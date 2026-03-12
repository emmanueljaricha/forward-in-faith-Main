<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class AnnouncementController extends Controller
{
    public function __construct(private AuditService $audit) {}

    // S5.1 — POST /api/v1/announcements
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('send-sms');
        $data = $request->validate([
            'message' => 'required|string|max:480',
            'target_church_titles' => 'nullable|array',
            'target_assembly_ids' => 'nullable|array',
        ]);
        $user = auth('api')->user();
        $recipients = $this->getRecipientCount($data);

        $id = DB::table('announcements')->insertGetId([
            'announcement' => $data['message'],
            'date' => now()->toDateString(),
            'posted_by' => "{$user->firstname} {$user->surname}",
            'total_recipients' => $recipients, 'total_sent' => 0, 'total_failed' => 0,
            'announcement_to' => json_encode(array_merge(
                $data['target_church_titles'] ?? [],
                $data['target_assembly_ids'] ?? []
            )),
            'assembly_id' => $user->assembly_id,
            'created_at' => now(),
        ]);

        $this->audit->log('announcement_sent', 'announcements', $id);

        // F4.1 AC-5 — Dispatch per-recipient SMS queue job
        \App\Jobs\AnnouncementSendJob::dispatch(
            $id, $data['message'],
            $data['target_church_titles'] ?? [],
            $data['target_assembly_ids'] ?? []
        );

        return response()->json(['success' => true, 'announcement_id' => $id, 'estimated_recipients' => $recipients], 202);
    }

    // S5.2 — POST /api/v1/announcements/preview
    public function preview(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target_church_titles' => 'nullable|array',
            'target_assembly_ids' => 'nullable|array',
        ]);
        return response()->json(['success' => true, 'estimated_recipients' => $this->getRecipientCount($data)]);
    }

    // S5.3 — GET /api/v1/announcements
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('announcements')->orderByDesc('created_at');
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        return response()->json(['success' => true, 'data' => $query->paginate(20)]);
    }

    public function show(int $id): JsonResponse
    {
        $ann = DB::table('announcements')->find($id);
        if (!$ann) abort(404);
        $logs = DB::table('announcement_sms_log')->where('announcement_id', $id)->get();
        return response()->json(['success' => true, 'announcement' => $ann, 'sms_log' => $logs]);
    }

    private function getRecipientCount(array $data): int
    {
        $query = DB::table('people_info')->whereNull('deleted_at')->whereNotNull('cell');
        if (!empty($data['target_church_titles'])) $query->whereIn('church_title', $data['target_church_titles']);
        if (!empty($data['target_assembly_ids'])) $query->whereIn('assembly_id', $data['target_assembly_ids']);
        return $query->count();
    }

    // F4.1 AC-7 — GET /api/v1/announcements/{id}/progress
    public function sendProgress(int $id): JsonResponse
    {
        $ann = DB::table('announcements')->where('announcement_id', $id)->first();
        if (!$ann) abort(404);
        $complete = ($ann->total_sent + $ann->total_failed) >= $ann->total_recipients && $ann->total_recipients > 0;
        return response()->json([
            'success' => true,
            'total_recipients' => $ann->total_recipients,
            'total_sent' => $ann->total_sent,
            'total_failed' => $ann->total_failed,
            'complete' => $complete,
            'progress_text' => $complete
                ? "Sent {$ann->total_sent}/{$ann->total_recipients} ({$ann->total_failed} failed)"
                : "Sending... {$ann->total_sent}/{$ann->total_recipients}",
        ]);
    }
}
