<?php

namespace App\Jobs;

use App\Models\Tithe;
use App\Services\SmsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * F2.1 AC-5 — Async tithe receipt delivery via SMS + email
 */
class TitheReceiptJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 3;
    public $backoff = [60, 600]; // 1 min, then 10 min

    public function __construct(
        public int $titheId
    ) {}

    public function handle(): void
    {
        $tithe = Tithe::with('member')->find($this->titheId);
        if (!$tithe || !$tithe->member) {
            Log::warning("TitheReceiptJob: tithe #{$this->titheId} or member not found");
            return;
        }

        $member = $tithe->member;
        $smsSent = false;
        $emailSent = false;

        // Load SMS template
        $template = DB::table('sms_templates')->where('slug', 'tithe_receipt')->first();
        $smsContent = $template
            ? str_replace(
                ['{{name}}', '{{amount}}', '{{date}}', '{{receipt_no}}'],
                [$member->name, number_format($tithe->amount, 2), $tithe->date_paid, $tithe->receipt],
                $template->content
            )
            : "Dear {$member->name}, your tithe of ZAR " . number_format($tithe->amount, 2) .
              " has been recorded. Receipt: {$tithe->receipt}. God bless you.";

        // Send SMS
        if (!empty($member->cell)) {
            try {
                $consent = DB::table('consents')
                    ->where('member_id', $member->member_id)
                    ->where('type', 'sms')
                    ->whereNull('revoked_at')
                    ->exists();

                if ($consent) {
                    $sms = app(SmsService::class);
                    $result = $sms->send($member->cell, $smsContent);
                    $smsSent = $result->success ?? false;
                } else {
                    Log::info("TitheReceiptJob: SMS consent not granted for member #{$member->member_id}");
                }
            } catch (\Throwable $e) {
                Log::warning("TitheReceiptJob SMS failed: {$e->getMessage()}");
            }
        }

        // Send Email
        if (!empty($member->email)) {
            try {
                $consent = DB::table('consents')
                    ->where('member_id', $member->member_id)
                    ->where('type', 'email')
                    ->whereNull('revoked_at')
                    ->exists();

                if ($consent) {
                    Mail::to($member->email)->send(new \App\Mail\OnboardingEmail(
                        subject: "Tithe Receipt — {$tithe->receipt}",
                        body: $smsContent,
                        memberName: $member->name
                    ));
                    $emailSent = true;
                }
            } catch (\Throwable $e) {
                Log::warning("TitheReceiptJob email failed: {$e->getMessage()}");
            }
        }

        // Update tithe record
        Tithe::where('tithe_id', $this->titheId)->update([
            'sms_sent' => $smsSent,
            'email_sent' => $emailSent,
        ]);

        Log::info("TitheReceiptJob complete: tithe #{$this->titheId}, sms={$smsSent}, email={$emailSent}");
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("TitheReceiptJob permanently failed for tithe #{$this->titheId}: {$exception->getMessage()}");
    }
}
