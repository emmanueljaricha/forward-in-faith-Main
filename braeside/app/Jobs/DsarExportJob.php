<?php

namespace App\Jobs;

use App\Models\Member;
use App\Services\AuditService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

/**
 * F5.4 AC-7 — Background DSAR export job
 * For large member data sets, runs in background and emails link when done.
 */
class DsarExportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 300;
    public $tries = 2;

    public function __construct(
        public int $memberId,
        public int $adminId,
        public string $adminEmail,
        public string $progressKey
    ) {}

    public function handle(): void
    {
        cache()->put($this->progressKey, ['status' => 'processing'], 3600);

        $member = Member::findOrFail($this->memberId);

        $data = [
            'exported_at' => now()->toIso8601String(),
            'member' => $member->toArray(),
            'tithes' => DB::table('tithing')->where('member_id', $this->memberId)->get()->toArray(),
            'pledges' => DB::table('pledges')->where('member_id', $this->memberId)->get()->toArray(),
            'pledge_payments' => DB::table('honour_pledge')
                ->whereIn('pledge_id', DB::table('pledges')->where('member_id', $this->memberId)->pluck('pledge_id'))
                ->get()->toArray(),
            'cell_group_memberships' => DB::table('tb_cellgroupmembers')->where('member_id', $this->memberId)->get()->toArray(),
            'consents' => DB::table('consents')->where('member_id', $this->memberId)->get()->toArray(),
            'audit_entries' => DB::table('audit_logs')
                ->where('table_name', 'people_info')
                ->where('record_id', $this->memberId)
                ->get()->toArray(),
        ];

        // Create ZIP
        $filename = "dsar_{$this->memberId}_" . now()->format('Y-m-d_His') . '.zip';
        $storagePath = "dsar_exports/{$filename}";
        $tempPath = storage_path("app/{$storagePath}");

        if (!is_dir(dirname($tempPath))) {
            mkdir(dirname($tempPath), 0755, true);
        }

        $zip = new \ZipArchive();
        $zip->open($tempPath, \ZipArchive::CREATE | \ZipArchive::OVERWRITE);
        $zip->addFromString('data.json', json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        $zip->close();

        // Email admin the download path
        try {
            Mail::to($this->adminEmail)->send(new \App\Mail\OnboardingEmail(
                subject: "DSAR Export Ready — Member #{$this->memberId}",
                body: "Your DSAR export for member #{$this->memberId} ({$member->name} {$member->surname}) is ready.\n\nPlease download it from the member's profile page within 24 hours.",
                memberName: 'Admin'
            ));
        } catch (\Throwable $e) {
            Log::warning("DsarExportJob: email notification failed: {$e->getMessage()}");
        }

        cache()->put($this->progressKey, [
            'status' => 'complete',
            'download_path' => $storagePath,
            'filename' => $filename,
        ], 86400); // 24hr TTL

        Log::info("DsarExportJob complete: member #{$this->memberId}, file={$filename}");
    }

    public function failed(\Throwable $exception): void
    {
        cache()->put($this->progressKey, [
            'status' => 'failed',
            'error' => $exception->getMessage(),
        ], 3600);
        Log::error("DsarExportJob failed for member #{$this->memberId}: {$exception->getMessage()}");
    }
}
