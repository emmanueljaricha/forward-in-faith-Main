<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Models\Tithe;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class TitheController extends Controller
{
    public function __construct(private AuditService $audit) {}

    // ─── S3.1 — POST /api/v1/tithes ───
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');

        $data = $request->validate([
            'member_id' => 'required|integer|exists:people_info,member_id',
            'amount' => 'required|numeric|gt:0|lte:999999.99',
            'date_paid' => 'required|date|before_or_equal:today',
            'payment_mode' => 'required|string',
        ]);

        $member = Member::findOrFail($data['member_id']);

        if ($member->status_level === 'Suspended') {
            return response()->json([
                'success' => false, 'message' => 'Member is suspended', 'error_code' => 'MEMBER_SUSPENDED',
            ], 400);
        }

        // Generate receipt number atomically
        $receipt = DB::transaction(function () use ($member) {
            $code = strtoupper(substr($member->assembly ?? 'BR', 0, 2));
            $prefix = "RCPT-{$code}-" . date('Y-m');
            $max = DB::table('tithing')
                ->where('receipt', 'like', "{$prefix}%")
                ->lockForUpdate()
                ->max('receipt');
            $seq = $max ? ((int)substr($max, -5) + 1) : 1;
            return "{$prefix}-" . str_pad($seq, 5, '0', STR_PAD_LEFT);
        });

        $user = auth('api')->user();
        $tithe = Tithe::create([
            'member_id' => $member->member_id,
            'firstname' => $member->name,
            'surname' => $member->surname,
            'date_paid' => $data['date_paid'],
            'amount' => $data['amount'],
            'receipt' => $receipt,
            'receipted_by' => "{$user->firstname} {$user->surname}",
            'payment_mode' => $data['payment_mode'],
            'sms_sent' => false,
            'email_sent' => false,
            'country_id' => $member->country_id,
            'province_id' => $member->province_id,
            'district_id' => $member->district_id,
            'region_id' => $member->region_id,
            'assembly_id' => $member->assembly_id,
        ]);

        $this->audit->log('tithe_recorded', 'tithing', $tithe->tithe_id);

        // F2.1 AC-5 — Dispatch async receipt SMS + email
        \App\Jobs\TitheReceiptJob::dispatch($tithe->tithe_id);

        return response()->json([
            'success' => true,
            'tithe_id' => $tithe->tithe_id,
            'receipt' => $receipt,
            'member_name' => "{$member->name} {$member->surname}",
            'amount' => $data['amount'],
            'sms_queued' => !empty($member->cell),
            'email_queued' => !empty($member->email),
        ], 201);
    }

    // ─── S3.2 — GET /api/v1/tithes ───
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');

        $query = Tithe::query();

        // Assembly scope
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) {
            $query->where('assembly_id', $user->assembly_id);
        }

        if ($memberId = $request->query('member_id')) $query->where('member_id', $memberId);
        if ($from = $request->query('from')) $query->where('date_paid', '>=', $from);
        if ($to = $request->query('to')) $query->where('date_paid', '<=', $to);
        if ($mode = $request->query('payment_mode')) $query->where('payment_mode', $mode);

        $sort = $request->query('sort', 'date_paid');
        $order = $request->query('order', 'desc');
        $allowed = ['date_paid', 'amount', 'receipt', 'tithe_id'];
        if (in_array($sort, $allowed)) $query->orderBy($sort, $order === 'asc' ? 'asc' : 'desc');

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json(['success' => true, 'data' => $query->paginate($perPage)]);
    }

    // ─── S3.3 — GET /api/v1/tithes/{id} ───
    public function show(int $id): JsonResponse
    {
        $tithe = Tithe::with('member:member_id,name,surname,email,cell')->findOrFail($id);

        // Assembly scope
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id && $tithe->assembly_id !== $user->assembly_id) {
            abort(403);
        }

        return response()->json(['success' => true, 'tithe' => $tithe]);
    }

    // ─── API #21 — GET /api/v1/tithes/{id}/receipt ───
    public function receipt(int $id): JsonResponse
    {
        $tithe = Tithe::with('member:member_id,name,surname,email,cell')->findOrFail($id);

        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id && $tithe->assembly_id !== $user->assembly_id) {
            abort(403);
        }

        // Return receipt data as JSON (PDF generation requires DomPDF package)
        return response()->json([
            'success' => true,
            'receipt' => [
                'receipt_number' => $tithe->receipt,
                'date' => $tithe->date_paid,
                'amount' => $tithe->amount,
                'payment_mode' => $tithe->payment_mode,
                'member_name' => "{$tithe->firstname} {$tithe->surname}",
                'receipted_by' => $tithe->receipted_by,
            ],
        ]);
    }
}
