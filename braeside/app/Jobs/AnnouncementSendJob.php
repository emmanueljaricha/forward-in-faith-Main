<?php

namespace App\Jobs;

use App\Models\Member;
use App\Services\SmsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * F4.1 AC-5 — Queue individual SMS sends per recipient
 * Replaces fire-and-forget with per-recipient queued sends + progress tracking.
 */
class AnnouncementSendJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 2;
    public $timeout = 300;

    public function __construct(
        public int $announcementId,
        public string $message,
        public array $targetChurchTitles = [],
        public array $targetAssemblyIds = []
    ) {}

    public function handle(): void
    {
        $query = DB::table('people_info')
            ->whereNull('deleted_at')
            ->whereNotNull('cell')
            ->where('cell', '!=', '');

        if (!empty($this->targetChurchTitles)) {
            $query->where(function ($q) {
                foreach ($this->targetChurchTitles as $title) {
                    $q->orWhere('church_title', 'LIKE', "%{$title}%");
                }
            });
        }

        if (!empty($this->targetAssemblyIds)) {
            $query->whereIn('assembly_id', $this->targetAssemblyIds);
        }

        // Check consent for each recipient
        $recipients = $query->select('member_id', 'cell', 'name')->get();
        $sent = 0;
        $failed = 0;

        foreach ($recipients as $i => $recipient) {
            try {
                $hasConsent = DB::table('consents')
                    ->where('member_id', $recipient->member_id)
                    ->where('type', 'sms')
                    ->whereNull('revoked_at')
                    ->exists();

                if (!$hasConsent) {
                    $failed++;
                    continue;
                }

                app(SmsService::class)->send($recipient->cell, $this->message);
                $sent++;
            } catch (\Throwable $e) {
                Log::warning("AnnouncementSendJob: SMS to {$recipient->cell} failed: {$e->getMessage()}");
                $failed++;
            }

            // F4.1 AC-7 — Update progress every 10 recipients
            if (($i + 1) % 10 === 0 || ($i + 1) === count($recipients)) {
                DB::table('announcements')
                    ->where('announcement_id', $this->announcementId)
                    ->update([
                        'total_sent' => $sent,
                        'total_failed' => $failed,
                    ]);
            }
        }

        // Final update
        DB::table('announcements')
            ->where('announcement_id', $this->announcementId)
            ->update([
                'total_sent' => $sent,
                'total_failed' => $failed,
            ]);

        Log::info("AnnouncementSendJob complete: announcement #{$this->announcementId}, sent={$sent}, failed={$failed}");
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("AnnouncementSendJob #{$this->announcementId} failed: {$exception->getMessage()}");
    }
}
