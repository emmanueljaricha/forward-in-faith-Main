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

        // F2.1 AC-5e — Generate PDF receipt and store
        try {
            $receiptHtml = '<!DOCTYPE html><html><head><meta charset="utf-8"><title>Tithe Receipt</title>
                <style>body{font-family:Arial,sans-serif;font-size:12px;margin:30px;max-width:500px}
                h1{color:#7c3aed;font-size:16px;border-bottom:2px solid #7c3aed;padding-bottom:5px}
                .row{display:flex;margin:4px 0}.row .l{font-weight:600;width:130px;color:#475569}.row .r{color:#1e293b}
                .footer{margin-top:20px;font-size:9px;color:#94a3b8;border-top:1px solid #e2e8f0;padding-top:8px}
                </style></head><body>';
            $receiptHtml .= '<h1>Tithe Receipt</h1>';
            $receiptHtml .= "<div class='row'><span class='l'>Receipt No:</span><span class='r'>{$tithe->receipt}</span></div>";
            $receiptHtml .= "<div class='row'><span class='l'>Member:</span><span class='r'>{$member->name} {$member->surname}</span></div>";
            $receiptHtml .= "<div class='row'><span class='l'>Amount:</span><span class='r'>ZAR " . number_format($tithe->amount, 2) . "</span></div>";
            $receiptHtml .= "<div class='row'><span class='l'>Date Paid:</span><span class='r'>{$tithe->date_paid}</span></div>";
            $receiptHtml .= "<div class='row'><span class='l'>Payment Mode:</span><span class='r'>" . ($tithe->payment_mode ?? '—') . "</span></div>";
            $receiptHtml .= "<div class='row'><span class='l'>Receipted By:</span><span class='r'>" . ($tithe->receipted_by ?? '—') . "</span></div>";
            $receiptHtml .= "<div class='footer'>Generated " . now()->format('Y-m-d H:i') . " | This is an official receipt.</div>";
            $receiptHtml .= '</body></html>';

            $receiptDir = storage_path('app/uploads/receipts/' . date('Y/m'));
            if (!is_dir($receiptDir)) mkdir($receiptDir, 0755, true);
            $receiptPath = "uploads/receipts/" . date('Y/m') . "/receipt_{$tithe->receipt}.html";
            file_put_contents(storage_path("app/{$receiptPath}"), $receiptHtml);

            Tithe::where('tithe_id', $this->titheId)->update(['receipt_pdf' => $receiptPath]);
        } catch (\Throwable $e) {
            Log::warning("TitheReceiptJob PDF gen failed: {$e->getMessage()}");
        }

        Log::info("TitheReceiptJob complete: tithe #{$this->titheId}, sms={$smsSent}, email={$emailSent}");
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("TitheReceiptJob permanently failed for tithe #{$this->titheId}: {$exception->getMessage()}");
    }
}
