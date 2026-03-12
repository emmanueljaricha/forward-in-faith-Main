<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Consent;
use App\Models\Member;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class PopiaController extends Controller
{
    public function __construct(private AuditService $audit) {}

    // ─── F5.4 — GET /api/v1/members/{id}/data-export ───
    public function dataExport(Request $request, int $id)
    {
        Gate::authorize('admin-only');

        $member = Member::findOrFail($id);

        // Rate limit: 5 per admin per day
        $today = now()->toDateString();
        $user = auth('api')->user();
        $exportCount = DB::table('audit_logs')
            ->where('action', 'dsar_export')
            ->where('user_id', $user->id)
            ->whereDate('created_at', $today)
            ->count();

        if ($exportCount >= 5) {
            return response()->json([
                'success' => false,
                'message' => 'Rate limit exceeded. Maximum 5 DSAR exports per day.',
                'error_code' => 'RATE_LIMIT_EXCEEDED',
            ], 429);
        }

        // Collect all member data
        $data = [
            'exported_at' => now()->toIso8601String(),
            'exported_by' => $user->username,
            'member' => $member->toArray(),
            'tithes' => DB::table('tithing')->where('member_id', $id)->get()->toArray(),
            'pledges' => DB::table('tb_pledges')->where('member_id', $id)->get()->toArray(),
            'pledge_payments' => DB::table('pledge_payments')
                ->whereIn('pledge_id', DB::table('tb_pledges')->where('member_id', $id)->pluck('pledge_id'))
                ->get()->toArray(),
            'cell_group_memberships' => DB::table('tb_cellgroupmembers')->where('member_id', $id)->get()->toArray(),
            'consents' => DB::table('consents')->where('member_id', $id)->get()->toArray(),
            'audit_entries' => DB::table('audit_logs')
                ->where('table_name', 'people_info')
                ->where('record_id', $id)
                ->get()->toArray(),
        ];

        $this->audit->log('dsar_export', 'people_info', $id);

        // Package as ZIP (F5.4 AC-4)
        $filename = "dsar_{$id}_" . now()->format('Y-m-d') . '.zip';
        $tempPath = storage_path('app/temp/' . $filename);
        if (!is_dir(dirname($tempPath))) {
            mkdir(dirname($tempPath), 0755, true);
        }

        $zip = new \ZipArchive();
        $zip->open($tempPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
        $zip->addFromString('data.json', json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        $zip->close();

        return response()->download($tempPath, $filename, [
            'Content-Type' => 'application/zip',
        ])->deleteFileAfterSend(true);
    }

    // ─── F5.5 — DELETE /api/v1/members/{id}/right-to-erasure ───
    public function rightToErasure(Request $request, int $id): JsonResponse
    {
        Gate::authorize('admin-only');

        $request->validate([
            'admin_password' => 'required|string',
        ]);

        // Re-authenticate admin
        $user = auth('api')->user();
        if (!Hash::check($request->input('admin_password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Admin password incorrect',
                'error_code' => 'ERASURE_AUTH_FAILED',
            ], 401);
        }

        $member = Member::findOrFail($id);

        // Auto-generate DSAR archive before erasure (legal retention)
        $dsarData = [
            'erased_at' => now()->toIso8601String(),
            'erased_by' => $user->username,
            'member' => $member->toArray(),
            'tithes' => DB::table('tithing')->where('member_id', $id)->get()->toArray(),
            'pledges' => DB::table('tb_pledges')->where('member_id', $id)->get()->toArray(),
            'pledge_payments' => DB::table('pledge_payments')
                ->whereIn('pledge_id', DB::table('tb_pledges')->where('member_id', $id)->pluck('pledge_id'))
                ->get()->toArray(),
            'cell_groups' => DB::table('tb_cellgroupmembers')->where('member_id', $id)->get()->toArray(),
            'consents' => DB::table('consents')->where('member_id', $id)->get()->toArray(),
            'audit_entries' => DB::table('audit_logs')
                ->where('table_name', 'people_info')->where('record_id', $id)->get()->toArray(),
        ];
        Storage::put(
            'dsar/erasure_' . $id . '_' . now()->format('Y-m-d_His') . '.json',
            json_encode($dsarData, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)
        );

        // Anonymize member data
        DB::transaction(function () use ($member, $id) {
            // Anonymize people_info
            DB::table('people_info')->where('member_id', $id)->update([
                'name' => 'ERASED',
                'surname' => 'ERASED',
                'email' => null,
                'cell' => null,
                'telephone' => null,
                'address' => null,
                'dob' => null,
                'nationality' => null,
                'native_language' => null,
                'deleted_at' => now(),
            ]);

            // Anonymize tithing (keep financial amounts)
            DB::table('tithing')->where('member_id', $id)->update([
                'firstname' => 'ERASED',
                'surname' => 'ERASED',
            ]);

            // Remove from cell group memberships
            DB::table('tb_cellgroupmembers')->where('member_id', $id)->delete();

            // Revoke all consents
            DB::table('consents')->where('member_id', $id)->whereNull('revoked_at')->update([
                'revoked_at' => now(),
                'revoked_via' => 'right_to_erasure',
            ]);

            // Anonymize audit entries referencing this member by name
            DB::table('audit_logs')
                ->where('table_name', 'people_info')
                ->where('record_id', $id)
                ->update([
                    'old_values' => null,
                    'new_values' => null,
                ]);
        });

        $fieldsAffected = 8; // name, surname, email, cell, telephone, address, dob, deleted_at
        $this->audit->log('right_to_erasure', 'people_info', $id);

        return response()->json([
            'success' => true,
            'message' => 'Member data anonymized',
            'fields_affected' => $fieldsAffected,
        ]);
    }

    // ─── API #77 — GET /api/v1/members/{id}/consents ───
    public function listConsents(int $id): JsonResponse
    {
        Member::findOrFail($id);
        $consents = Consent::where('member_id', $id)->get();
        return response()->json(['success' => true, 'data' => $consents]);
    }

    // ─── API #78 — POST /api/v1/members/{id}/consents ───
    public function recordConsent(Request $request, int $id): JsonResponse
    {
        Member::findOrFail($id);

        $data = $request->validate([
            'type' => 'required|in:sms,email,data_processing,marketing',
            'terms_version' => 'sometimes|string|max:10',
        ]);

        $consent = Consent::updateOrCreate(
            ['member_id' => $id, 'type' => $data['type']],
            [
                'given_at' => now(),
                'given_via' => 'web_form',
                'given_ip' => $request->ip(),
                'revoked_at' => null,
                'revoked_via' => null,
                'terms_version' => $data['terms_version'] ?? '1.0',
                'created_at' => now(),
            ]
        );

        $this->audit->log('consent_recorded', 'consents', $consent->id);

        return response()->json(['success' => true, 'consent' => $consent], 201);
    }

    // ─── API #79 — DELETE /api/v1/members/{id}/consents/{type} ───
    public function revokeConsent(Request $request, int $id, string $type): JsonResponse
    {
        Member::findOrFail($id);

        $consent = Consent::where('member_id', $id)
            ->where('type', $type)
            ->whereNull('revoked_at')
            ->firstOrFail();

        $consent->update([
            'revoked_at' => now(),
            'revoked_via' => 'admin_revocation',
        ]);

        $this->audit->log('consent_revoked', 'consents', $consent->id);

        return response()->json(['success' => true, 'message' => "Consent '{$type}' revoked"]);
    }
}
