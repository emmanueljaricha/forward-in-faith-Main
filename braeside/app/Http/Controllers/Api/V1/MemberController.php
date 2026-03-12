<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class MemberController extends Controller
{
    public function __construct(private AuditService $audit) {}

    // ─── S2.1 — GET /api/v1/members ───
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-members');

        $query = Member::query()
            ->forUser(auth('api')->user())
            ->select([
                'member_id', 'name', 'surname', 'email', 'cell', 'gender',
                'membership_type', 'status_level', 'church_title', 'assembly',
                'assembly_id', 'dob', 'join_date', 'title_id',
            ])
            ->with('title:id,title_name');

        // Search
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('surname', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('cell', 'like', "%{$search}%");
            });
        }

        // Filters
        foreach (['membership_type', 'status_level', 'church_title', 'assembly_id'] as $filter) {
            if ($val = $request->query($filter)) {
                $query->where($filter, $val);
            }
        }

        if ($request->query('cell_group_id')) {
            $memberIds = DB::table('tb_cellgroupmembers')
                ->where('group_id', $request->query('cell_group_id'))
                ->pluck('member_id');
            $query->whereIn('member_id', $memberIds);
        }

        // Include soft-deleted (admin only)
        if ($request->boolean('include_deleted') && auth('api')->user()->access_level === 'Admin') {
            $query->withTrashed();
        }

        // Sorting
        $sortField = $request->query('sort', 'surname');
        $sortOrder = $request->query('order', 'asc');
        $allowed = ['name', 'surname', 'email', 'membership_type', 'status_level', 'join_date', 'member_id'];
        if (in_array($sortField, $allowed)) {
            $query->orderBy($sortField, $sortOrder === 'desc' ? 'desc' : 'asc');
        }

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json([
            'success' => true,
            'data' => $query->paginate($perPage),
        ]);
    }

    // ─── S2.2 — POST /api/v1/members ───
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-members');

        $data = $request->validate([
            'name' => 'required|string|max:100|regex:/^[\pL\s\-]+$/u',
            'surname' => 'required|string|max:100|regex:/^[\pL\s\-]+$/u',
            'email' => 'nullable|email|max:254',
            'cell' => 'nullable|string|max:20',
            'telephone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'dob' => 'required|date|before:today',
            'join_date' => 'nullable|date',
            'gender' => 'required|in:M,F,Other',
            'marital' => 'nullable|string|max:50',
            'title_id' => 'nullable|integer',
            'church_title' => 'nullable|string|max:100',
            'membership_type' => 'required|string|exists:membership_type,member_status',
            'nationality' => 'nullable|string|max:100',
            'native_language' => 'nullable|string|max:100',
            'department' => 'nullable|string|max:100',
            'country_id' => 'nullable|integer',
            'province_id' => 'nullable|integer',
            'district_id' => 'nullable|integer',
            'region_id' => 'nullable|integer',
            'assembly_id' => 'required|integer|exists:tb_assembly,assembly_id',
        ]);

        // Require at least email or cell
        if (empty($data['email']) && empty($data['cell'])) {
            return response()->json([
                'success' => false,
                'message' => 'At least one of email or cell is required',
                'error_code' => 'CONTACT_REQUIRED',
            ], 400);
        }

        // Age check (16+)
        $dob = \Carbon\Carbon::parse($data['dob']);
        if ($dob->age < 16) {
            return response()->json([
                'success' => false,
                'message' => 'Member must be at least 16 years old',
                'error_code' => 'AGE_LIMIT',
            ], 422);
        }

        // Normalize cell to +27 format
        if (!empty($data['cell']) && str_starts_with($data['cell'], '0')) {
            $data['cell'] = '+27' . substr($data['cell'], 1);
        }

        // Title case
        $data['name'] = mb_convert_case($data['name'], MB_CASE_TITLE, 'UTF-8');
        $data['surname'] = mb_convert_case($data['surname'], MB_CASE_TITLE, 'UTF-8');

        // Duplicate check
        $warning = null;
        $duplicate = Member::where('name', $data['name'])
            ->where('surname', $data['surname'])
            ->where('dob', $data['dob'])
            ->whereNull('deleted_at')
            ->first();
        if ($duplicate) {
            $warning = 'Possible duplicate member found';
        }

        // Check soft-deleted with same email
        if (!empty($data['email'])) {
            $softDeleted = Member::withTrashed()
                ->where('email', $data['email'])
                ->whereNotNull('deleted_at')
                ->first();
            if ($softDeleted) {
                return response()->json([
                    'success' => false,
                    'message' => 'A deleted member with this email exists. Consider restoring.',
                    'error_code' => 'SOFT_DELETED_EXISTS',
                    'existing_member_id' => $softDeleted->member_id,
                ], 409);
            }

            // Active duplicate email
            $activeEmail = Member::where('email', $data['email'])->whereNull('deleted_at')->first();
            if ($activeEmail) {
                return response()->json([
                    'success' => false,
                    'message' => 'A member with this email already exists',
                    'error_code' => 'DUPLICATE_EMAIL',
                ], 409);
            }
        }

        $data['status_level'] = 'Active';
        $member = Member::create($data);

        $this->audit->log('member_created', 'people_info', $member->member_id, null, null, $data);

        // F1.7 — New Believer Onboarding (dispatches 5-step workflow via Clickatell SMS + email)
        if ($data['membership_type'] === 'New Believer') {
            \App\Jobs\NewBelieverOnboardingJob::dispatch($member, 0);
        }

        $response = [
            'success' => true,
            'member' => $member,
        ];
        if ($warning) {
            $response['warning'] = $warning;
        }

        return response()->json($response, 201);
    }

    // ─── S2.3 — PUT /api/v1/members/{id} ───
    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-members');

        $member = Member::forUser(auth('api')->user())->findOrFail($id);
        $oldValues = $member->toArray();

        $data = $request->validate([
            'name' => 'sometimes|string|max:100',
            'surname' => 'sometimes|string|max:100',
            'email' => 'sometimes|nullable|email|max:254',
            'cell' => 'sometimes|nullable|string|max:20',
            'dob' => 'sometimes|date|before:today',
            'gender' => 'sometimes|in:M,F,Other',
            'membership_type' => 'sometimes|string',
            'assembly_id' => 'sometimes|integer|exists:tb_assembly,assembly_id',
            'title_id' => 'sometimes|nullable|integer',
            'church_title' => 'sometimes|nullable|string|max:100',
            'nationality' => 'sometimes|nullable|string|max:100',
            'native_language' => 'sometimes|nullable|string|max:100',
            'department' => 'sometimes|nullable|string|max:100',
            'marital' => 'sometimes|nullable|string|max:50',
            'address' => 'sometimes|nullable|string|max:500',
            'telephone' => 'sometimes|nullable|string|max:20',
        ]);

        // Non-admin cannot change assembly
        if (isset($data['assembly_id']) && auth('api')->user()->access_level !== 'Admin') {
            unset($data['assembly_id']);
        }

        // Optimistic locking
        if ($request->header('If-Unmodified-Since')) {
            $since = \Carbon\Carbon::parse($request->header('If-Unmodified-Since'));
            if ($member->updated_at->greaterThan($since)) {
                return response()->json([
                    'success' => false,
                    'message' => 'Record has been modified by another user',
                    'error_code' => 'CONFLICT',
                ], 409);
            }
        }

        $member->update($data);

        $this->audit->log('update', 'people_info', $id, null, $oldValues, $member->fresh()->toArray());

        return response()->json([
            'success' => true,
            'member' => $member->fresh(),
        ]);
    }

    // ─── S2.4 — DELETE /api/v1/members/{id} ───
    public function destroy(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users'); // Admin only

        $member = Member::findOrFail($id);

        // Check for unpaid pledges
        $hasPledges = DB::table('pledges')
            ->where('member_id', $id)
            ->where('pledge_status', 'Open')
            ->where('balance_due', '>', 0)
            ->exists();

        if ($hasPledges) {
            return response()->json([
                'success' => false,
                'message' => 'Member has outstanding pledges',
                'error_code' => 'HAS_PLEDGES',
            ], 400);
        }

        $member->delete();

    // Track who deleted (F1.4 AC-2)
    DB::table('people_info')->where('member_id', $id)->update([
        'deleted_by' => auth('api')->id(),
    ]);

        // F1.7 — Cancel any pending onboarding jobs for this member
        try {
            DB::table('jobs')
                ->where('payload', 'like', '%NewBelieverOnboardingJob%')
                ->where('payload', 'like', '%"member_id":' . $id . '%')
                ->orWhere(function ($q) use ($id) {
                    $q->where('payload', 'like', '%NewBelieverOnboardingJob%')
                      ->where('payload', 'like', '%\\"member_id\\":' . $id . '%');
                })
                ->delete();
        } catch (\Throwable $e) {
            // Jobs table may not exist if queue=sync; safe to ignore
        }

        // Schedule hard delete in 90 days
        DB::table('deletion_schedules')->insert([
            'table_name' => 'people_info',
            'record_id' => $id,
            'scheduled_for' => now()->addDays(90),
            'created_by' => auth('api')->id(),
            'created_at' => now(),
        ]);

        $this->audit->log('member_deleted', 'people_info', $id);

        return response()->json([
            'success' => true,
            'message' => 'Member soft-deleted. Hard delete scheduled in 90 days.',
        ]);
    }

    // ─── S2.5 — POST /api/v1/members/{id}/restore ───
    public function restore(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $member = Member::withTrashed()->findOrFail($id);
        $member->restore();

        DB::table('deletion_schedules')
            ->where('table_name', 'people_info')
            ->where('record_id', $id)
            ->whereNull('executed_at')
            ->delete();

        $this->audit->log('member_restored', 'people_info', $id);

        return response()->json([
            'success' => true,
            'message' => 'Member restored',
            'member' => $member,
        ]);
    }

    // ─── S2.6 — GET /api/v1/members/{id} ───
    public function show(int $id): JsonResponse
    {
        Gate::authorize('manage-members');

        $member = Member::forUser(auth('api')->user())
            ->with(['title:id,title_name', 'assemblyRelation:assembly_id,assembly_name'])
            ->findOrFail($id);

        // Recent tithes
        $tithes = DB::table('tithing')
            ->where('member_id', $id)
            ->orderByDesc('date_paid')
            ->limit(10)
            ->get(['tithe_id', 'date_paid', 'amount', 'receipt', 'payment_mode']);

        // Open pledges
        $pledges = DB::table('pledges')
            ->where('member_id', $id)
            ->where('pledge_status', 'Open')
            ->get(['pledge_id', 'date', 'amount_pledged', 'balance_due', 'pledge_towards', 'date_to_honour_pledge']);

        // Financial summary
        $totalTithes = DB::table('tithing')->where('member_id', $id)->sum('amount');
        $totalPledged = DB::table('pledges')->where('member_id', $id)->sum('amount_pledged');
        $totalPledgePaid = DB::table('pledges')->where('member_id', $id)->sum('payments_to_date');

        // Cell group membership (F1.5 AC-4)
        $cellGroup = DB::table('tb_cellgroupmembers as cgm')
            ->join('cell_groups as cg', 'cgm.group_id', '=', 'cg.group_id')
            ->where('cgm.member_id', $id)
            ->select('cg.group_id', 'cg.group_name', 'cg.leader_name', 'cg.leader_surname', 'cg.cell_group_area', 'cgm.created_at as assigned_at')
            ->first();

        // Activity log — recent audit entries for this member (F1.5 AC-5)
        $activityLog = DB::table('audit_logs')
            ->where('table_name', 'people_info')
            ->where('record_id', $id)
            ->orderByDesc('created_at')
            ->limit(20)
            ->get(['created_at', 'action', 'user_name', 'ip_address', 'old_values', 'new_values']);

        return response()->json([
            'success' => true,
            'member' => $member,
            'recent_tithes' => $tithes,
            'open_pledges' => $pledges,
            'financial_summary' => [
                'total_tithes' => $totalTithes,
                'total_pledged' => $totalPledged,
                'total_pledge_paid' => $totalPledgePaid,
                'pledge_balance' => $totalPledged - $totalPledgePaid,
            ],
            'cell_group' => $cellGroup,
            'activity_log' => $activityLog,
        ]);
    }

    // ─── F1.6 — POST /api/v1/members/import/preview ───
    // Step 1: Upload file → return detected columns + first 5 rows
    public function importPreview(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $request->validate(['file' => 'required|file|mimes:csv,xlsx,xls,txt|max:5120']);

        $file = $request->file('file');
        $path = $file->store('imports', 'local');

        $rows = $this->parseCsv(storage_path('app/' . $path), 10);
        if (empty($rows)) {
            return response()->json(['success' => false, 'message' => 'File is empty or cannot be read'], 422);
        }

        $headers = array_keys($rows[0]);
        $memberFields = ['name', 'surname', 'email', 'cell', 'telephone', 'dob', 'gender',
            'membership_type', 'church_title', 'department', 'nationality', 'native_language',
            'marital', 'address', 'assembly_id', 'join_date'];

        // Auto-map: match headers to member fields (case-insensitive)
        $autoMap = [];
        foreach ($headers as $h) {
            $normalized = strtolower(trim(str_replace([' ', '-'], '_', $h)));
            if (in_array($normalized, $memberFields)) {
                $autoMap[$h] = $normalized;
            } elseif ($normalized === 'first_name' || $normalized === 'firstname') {
                $autoMap[$h] = 'name';
            } elseif ($normalized === 'last_name' || $normalized === 'lastname') {
                $autoMap[$h] = 'surname';
            } elseif ($normalized === 'phone' || $normalized === 'mobile' || $normalized === 'cell_number') {
                $autoMap[$h] = 'cell';
            } elseif ($normalized === 'date_of_birth' || $normalized === 'birth_date') {
                $autoMap[$h] = 'dob';
            } else {
                $autoMap[$h] = ''; // unmapped
            }
        }

        return response()->json([
            'success' => true, 'file_path' => $path,
            'detected_columns' => $headers,
            'auto_mapping' => $autoMap,
            'member_fields' => $memberFields,
            'preview_rows' => array_slice($rows, 0, 5),
            'total_rows' => count($rows),
        ]);
    }

    // ─── F1.6 — POST /api/v1/members/import/validate ───
    // Step 2: Apply column mapping → validate all rows → return valid/invalid
    public function importValidate(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $request->validate([
            'file_path' => 'required|string',
            'mapping' => 'required|array',
        ]);

        $fullPath = storage_path('app/' . $request->input('file_path'));
        if (!file_exists($fullPath)) {
            return response()->json(['success' => false, 'message' => 'File not found. Please re-upload.'], 404);
        }

        $rows = $this->parseCsv($fullPath, 1000);
        $mapping = $request->input('mapping'); // { "CSV Column" => "member_field" }

        $valid = [];
        $invalid = [];

        foreach ($rows as $i => $row) {
            $mapped = [];
            foreach ($mapping as $csvCol => $memberField) {
                if (!empty($memberField) && isset($row[$csvCol])) {
                    $mapped[$memberField] = trim($row[$csvCol]);
                }
            }

            $errors = $this->validateImportRow($mapped, $i + 2); // +2 for header row + 1-indexed
            if (empty($errors)) {
                $valid[] = ['row' => $i + 2, 'data' => $mapped];
            } else {
                $invalid[] = ['row' => $i + 2, 'data' => $mapped, 'errors' => $errors];
            }
        }

        return response()->json([
            'success' => true,
            'total' => count($rows),
            'valid_count' => count($valid),
            'invalid_count' => count($invalid),
            'valid_rows' => array_slice($valid, 0, 10), // preview
            'invalid_rows' => $invalid,
            'file_path' => $request->input('file_path'),
            'mapping' => $mapping,
        ]);
    }

    // ─── F1.6 — POST /api/v1/members/import ───
    // Step 3: Commit validated rows
    public function import(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $request->validate([
            'file_path' => 'required|string',
            'mapping' => 'required|array',
        ]);

        $fullPath = storage_path('app/' . $request->input('file_path'));
        if (!file_exists($fullPath)) {
            return response()->json(['success' => false, 'message' => 'File not found'], 404);
        }

        $rows = $this->parseCsv($fullPath, 1000);
        $mapping = $request->input('mapping');
        $imported = 0;
        $errors = [];

        foreach ($rows as $i => $row) {
            $mapped = [];
            foreach ($mapping as $csvCol => $memberField) {
                if (!empty($memberField) && isset($row[$csvCol])) {
                    $mapped[$memberField] = trim($row[$csvCol]);
                }
            }

            $rowErrors = $this->validateImportRow($mapped, $i + 2);
            if (!empty($rowErrors)) {
                $errors[] = ['row' => $i + 2, 'errors' => $rowErrors];
                continue;
            }

            // Normalize
            $mapped['name'] = mb_convert_case($mapped['name'] ?? '', MB_CASE_TITLE, 'UTF-8');
            $mapped['surname'] = mb_convert_case($mapped['surname'] ?? '', MB_CASE_TITLE, 'UTF-8');
            if (!empty($mapped['cell']) && str_starts_with($mapped['cell'], '0')) {
                $mapped['cell'] = '+27' . substr($mapped['cell'], 1);
            }
            $mapped['status_level'] = $mapped['status_level'] ?? 'Active';
            $mapped['membership_type'] = $mapped['membership_type'] ?? 'Full Member';

            // Duplicate email check
            if (!empty($mapped['email'])) {
                $exists = Member::where('email', $mapped['email'])->whereNull('deleted_at')->exists();
                if ($exists) {
                    $errors[] = ['row' => $i + 2, 'errors' => ['Duplicate email: ' . $mapped['email']]];
                    continue;
                }
            }

            try {
                Member::create($mapped);
                $imported++;
            } catch (\Throwable $e) {
                $errors[] = ['row' => $i + 2, 'errors' => [$e->getMessage()]];
            }
        }

        // Audit
        $this->audit->log('members_imported', 'people_info', null, null, null, [
            'imported' => $imported, 'errors' => count($errors),
        ]);

        // Cleanup temp file
        @unlink($fullPath);

        return response()->json([
            'success' => true,
            'message' => "Imported {$imported} members" . (count($errors) > 0 ? ", " . count($errors) . " errors" : ""),
            'imported' => $imported,
            'error_count' => count($errors),
            'errors' => array_slice($errors, 0, 50),
        ], 201);
    }

    private function parseCsv(string $path, int $maxRows): array
    {
        $rows = [];
        $handle = @fopen($path, 'r');
        if (!$handle) return [];

        $headers = fgetcsv($handle);
        if (!$headers) { fclose($handle); return []; }

        // Clean BOM and trim
        $headers = array_map(fn($h) => trim(preg_replace('/^\xEF\xBB\xBF/', '', $h)), $headers);

        $count = 0;
        while (($line = fgetcsv($handle)) !== false && $count < $maxRows) {
            if (count($line) !== count($headers)) continue; // skip malformed rows
            $rows[] = array_combine($headers, $line);
            $count++;
        }
        fclose($handle);
        return $rows;
    }

    private function validateImportRow(array $data, int $rowNum): array
    {
        $errors = [];
        if (empty($data['name'])) $errors[] = "Row {$rowNum}: name is required";
        if (empty($data['surname'])) $errors[] = "Row {$rowNum}: surname is required";
        if (empty($data['email']) && empty($data['cell'])) $errors[] = "Row {$rowNum}: email or cell required";
        if (!empty($data['email']) && !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
            $errors[] = "Row {$rowNum}: invalid email format";
        }
        if (!empty($data['dob'])) {
            $dob = \Carbon\Carbon::parse($data['dob'] ?? '2000-01-01');
            if ($dob->isFuture()) $errors[] = "Row {$rowNum}: DOB cannot be future";
            if ($dob->age < 16) $errors[] = "Row {$rowNum}: member must be 16+";
        }
        if (!empty($data['gender']) && !in_array($data['gender'], ['M', 'F', 'Other'])) {
            $errors[] = "Row {$rowNum}: gender must be M, F, or Other";
        }
        return $errors;
    }

    // ─── API #16 — GET /api/v1/members/export ───
    public function export(Request $request)
    {
        Gate::authorize('manage-members');

        $query = Member::query()
            ->forUser(auth('api')->user())
            ->select(['member_id', 'name', 'surname', 'email', 'cell', 'gender', 'dob',
                       'membership_type', 'status_level', 'church_title', 'assembly', 'join_date']);

        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('surname', 'like', "%{$search}%");
            });
        }

        foreach (['membership_type', 'status_level', 'church_title', 'assembly_id'] as $filter) {
            if ($val = $request->query($filter)) $query->where($filter, $val);
        }

        $members = $query->limit(500)->get();
        $this->audit->log('member_export', 'people_info', null);

        $format = $request->query('format', 'json');

        // ── PDF Export ──
        if ($format === 'pdf') {
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.members', [
                'members' => $members,
                'filters' => $request->only(['membership_type', 'status_level', 'church_title', 'search']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            $pdf->setPaper('a4', 'landscape');
            return $pdf->download('members_export.pdf');
        }

        // ── XLSX Export (streamed CSV with xlsx-compatible headers) ──
        if ($format === 'xlsx') {
            $headers = [
                'Content-Type' => 'text/csv',
                'Content-Disposition' => 'attachment; filename="members_export.xlsx"',
            ];
            $callback = function () use ($members) {
                $out = fopen('php://output', 'w');
                // BOM for Excel UTF-8 detection
                fwrite($out, "\xEF\xBB\xBF");
                fputcsv($out, ['Name', 'Surname', 'Email', 'Cell', 'Gender', 'DOB', 'Membership Type', 'Status', 'Church Title', 'Assembly', 'Join Date']);
                foreach ($members as $m) {
                    fputcsv($out, [
                        $m->name, $m->surname, $m->email, $m->cell, $m->gender, $m->dob,
                        $m->membership_type, $m->status_level, $m->church_title, $m->assembly, $m->join_date,
                    ]);
                }
                fclose($out);
            };
            return response()->stream($callback, 200, $headers);
        }

        return response()->json([
            'success' => true,
            'data' => $members,
            'total' => $members->count(),
        ]);
    }

    // ─── API #17 — GET /api/v1/members/{id}/financial-summary ───
    public function financialSummary(int $id): JsonResponse
    {
        Gate::authorize('manage-members');

        $member = Member::forUser(auth('api')->user())->findOrFail($id);

        $tithes = DB::table('tithing')->where('member_id', $id)
            ->orderByDesc('date_paid')->get(['tithe_id', 'date_paid', 'amount', 'receipt', 'payment_mode']);

        $pledges = DB::table('pledges')->where('member_id', $id)
            ->get(['pledge_id', 'date', 'amount_pledged', 'payments_to_date', 'balance_due', 'pledge_status', 'pledge_towards']);

        $pledgePayments = DB::table('pledge_payments')
            ->whereIn('pledge_id', $pledges->pluck('pledge_id'))
            ->orderByDesc('date')->get();

        $totalTithes = $tithes->sum('amount');
        $totalPledged = $pledges->sum('amount_pledged');
        $totalPledgePaid = $pledges->sum('payments_to_date');

        return response()->json([
            'success' => true,
            'member_name' => "{$member->name} {$member->surname}",
            'tithes' => $tithes,
            'pledges' => $pledges,
            'pledge_payments' => $pledgePayments,
            'summary' => [
                'total_tithes' => $totalTithes,
                'total_pledged' => $totalPledged,
                'total_pledge_paid' => $totalPledgePaid,
                'pledge_balance' => $totalPledged - $totalPledgePaid,
                'tithe_count' => $tithes->count(),
                'pledge_count' => $pledges->count(),
            ],
        ]);
    }

    // ─── F1.5 AC-7 — GET /api/v1/members/{id}/pdf ───
    public function downloadPdf(int $id)
    {
        Gate::authorize('manage-members');
        $member = Member::forUser(auth('api')->user())->findOrFail($id);

        $tithes = DB::table('tithing')->where('member_id', $id)->orderByDesc('date_paid')->limit(10)->get();
        $totalTithes = DB::table('tithing')->where('member_id', $id)->sum('amount');
        $cellGroup = DB::table('tb_cellgroupmembers as cgm')
            ->join('cell_groups as cg', 'cgm.group_id', '=', 'cg.group_id')
            ->where('cgm.member_id', $id)
            ->select('cg.group_name', 'cg.leader_name')
            ->first();

        $html = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Member Profile</title>
            <style>body{font-family:Arial,sans-serif;font-size:12px;margin:20px}
            h1{color:#4f46e5;font-size:18px;border-bottom:2px solid #4f46e5;padding-bottom:5px}
            h2{font-size:14px;color:#334155;margin-top:15px}
            table{width:100%;border-collapse:collapse;margin-top:8px}
            th,td{border:1px solid #cbd5e1;padding:6px 10px;text-align:left;font-size:11px}
            th{background:#f1f5f9;font-weight:600}
            .meta{color:#64748b;font-size:10px;margin-top:20px}
            .kv{display:flex;margin:3px 0}.kv .k{font-weight:600;width:140px;color:#475569}.kv .v{color:#1e293b}
            </style></head><body>';

        $html .= "<h1>Member Profile Card</h1>";
        $html .= "<div class='kv'><span class='k'>Name:</span><span class='v'>{$member->name} {$member->surname}</span></div>";
        $html .= "<div class='kv'><span class='k'>Email:</span><span class='v'>" . ($member->email ?? '—') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Cell:</span><span class='v'>" . ($member->cell ?? '—') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Gender:</span><span class='v'>" . ($member->gender ?? '—') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>DOB:</span><span class='v'>" . ($member->dob ?? '—') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Membership:</span><span class='v'>" . ($member->membership_type ?? 'Full Member') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Church Title:</span><span class='v'>" . ($member->church_title ?? '—') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Status:</span><span class='v'>" . ($member->status_level ?? 'Active') . "</span></div>";
        $html .= "<div class='kv'><span class='k'>Join Date:</span><span class='v'>" . ($member->join_date ?? '—') . "</span></div>";

        if ($cellGroup) {
            $html .= "<h2>Cell Group</h2>";
            $html .= "<div class='kv'><span class='k'>Group:</span><span class='v'>{$cellGroup->group_name}</span></div>";
            $html .= "<div class='kv'><span class='k'>Leader:</span><span class='v'>" . ($cellGroup->leader_name ?? '—') . "</span></div>";
        }

        $html .= "<h2>Financial Summary</h2>";
        $html .= "<div class='kv'><span class='k'>Total Tithes:</span><span class='v'>ZAR " . number_format($totalTithes, 2) . "</span></div>";

        if ($tithes->count() > 0) {
            $html .= "<h2>Recent Tithes</h2><table><thead><tr><th>Date</th><th>Amount</th><th>Receipt</th><th>Mode</th></tr></thead><tbody>";
            foreach ($tithes as $t) {
                $html .= "<tr><td>{$t->date_paid}</td><td>ZAR " . number_format($t->amount, 2) . "</td><td>{$t->receipt}</td><td>" . ($t->payment_mode ?? '—') . "</td></tr>";
            }
            $html .= "</tbody></table>";
        }

        $html .= "<p class='meta'>Generated " . now()->format('Y-m-d H:i') . " | Member ID #{$id}</p>";
        $html .= '</body></html>';

        return response($html, 200, [
            'Content-Type' => 'text/html',
            'Content-Disposition' => "inline; filename=\"member_{$id}_profile.html\"",
        ]);
    }

    // ─── F1.6 AC-5 — GET /api/v1/members/import/progress/{key} ───
    public function importProgress(string $key): JsonResponse
    {
        $progress = cache()->get("import_progress_{$key}");
        if (!$progress) {
            return response()->json(['success' => false, 'message' => 'No import in progress'], 404);
        }
        return response()->json(['success' => true, 'data' => $progress]);
    }
}
