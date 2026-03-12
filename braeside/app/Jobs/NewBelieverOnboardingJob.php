<?php

namespace App\Jobs;

use App\Models\Member;
use App\Mail\OnboardingEmail;
use App\Services\AuditService;
use App\Services\SmsService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class NewBelieverOnboardingJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $tries = 2;
    public $backoff = [3600]; // retry after 1 hour

    /**
     * Onboarding schedule: [step => [delay_days, slug, channels]]
     */
    private const STEPS = [
        0 => ['delay' => 0,  'slug' => 'onboarding_welcome',          'channels' => ['sms', 'email']],
        1 => ['delay' => 3,  'slug' => 'onboarding_getting_started',   'channels' => ['email']],
        2 => ['delay' => 7,  'slug' => 'onboarding_cell_group',        'channels' => ['sms', 'email']],
        3 => ['delay' => 14, 'slug' => 'onboarding_checkin',           'channels' => ['sms']],
        4 => ['delay' => 30, 'slug' => 'onboarding_followup',          'channels' => ['email']],
    ];

    public function __construct(
        public Member $member,
        public int $step = 0
    ) {}

    public function handle(): void
    {
        // Guard: member still exists and not soft-deleted
        $member = Member::withoutTrashed()->find($this->member->member_id);
        if (!$member) {
            Log::info("Onboarding cancelled: member #{$this->member->member_id} deleted");
            return;
        }

        $stepConfig = self::STEPS[$this->step] ?? null;
        if (!$stepConfig) return;

        $slug     = $stepConfig['slug'];
        $channels = $stepConfig['channels'];

        // Load template
        $template = DB::table('sms_templates')->where('slug', $slug)->first();
        if (!$template) {
            Log::warning("Onboarding template '{$slug}' not found, skipping step {$this->step}");
            $this->dispatchNextStep();
            return;
        }

        // Render content with placeholders
        $content = $this->renderTemplate($template->content, $member);
        $subject = $template->subject ?? 'Message from FIF';

        // Send SMS if applicable
        if (in_array('sms', $channels)) {
            $this->sendSms($member, $content);
        }

        // Send Email if applicable
        if (in_array('email', $channels)) {
            $this->sendEmail($member, $subject, $content);
        }

        // Audit log
        try {
            $audit = app(AuditService::class);
            $audit->log(
                'onboarding_message_sent',
                'people_info',
                $member->member_id,
                null,
                null,
                ['step' => $this->step, 'template' => $slug]
            );
        } catch (\Throwable $e) {
            Log::warning("Audit log failed for onboarding step {$this->step}: {$e->getMessage()}");
        }

        // Dispatch next step
        $this->dispatchNextStep();
    }

    private function sendSms(Member $member, string $content): void
    {
        // Skip if no cell number
        if (empty($member->cell)) {
            Log::info("Onboarding step {$this->step}: no cell, skipping SMS for member #{$member->member_id}");
            return;
        }

        // Check SMS consent
        if (!$this->hasConsent($member->member_id, 'sms')) {
            Log::info("Onboarding step {$this->step}: SMS consent revoked for member #{$member->member_id}");
            return;
        }

        try {
            $sms = app(SmsService::class);
            $result = $sms->send($member->cell, $content);
            if (!$result->success) {
                Log::warning("Onboarding SMS failed for member #{$member->member_id}: {$result->error}");
            }
        } catch (\Throwable $e) {
            Log::error("Onboarding SMS exception for member #{$member->member_id}: {$e->getMessage()}");
        }
    }

    private function sendEmail(Member $member, string $subject, string $content): void
    {
        // Skip if no email
        if (empty($member->email)) {
            Log::info("Onboarding step {$this->step}: no email, skipping email for member #{$member->member_id}");
            return;
        }

        // Check email consent
        if (!$this->hasConsent($member->member_id, 'email')) {
            Log::info("Onboarding step {$this->step}: email consent revoked for member #{$member->member_id}");
            return;
        }

        try {
            Mail::to($member->email)->send(new OnboardingEmail(
                subject: $subject,
                body: $content,
                memberName: $member->name
            ));
        } catch (\Throwable $e) {
            Log::error("Onboarding email exception for member #{$member->member_id}: {$e->getMessage()}");
        }
    }

    private function hasConsent(int $memberId, string $type): bool
    {
        return DB::table('consents')
            ->where('member_id', $memberId)
            ->where('type', $type)
            ->whereNull('revoked_at')
            ->exists();
    }

    private function renderTemplate(string $template, Member $member): string
    {
        $replacements = [
            '{{name}}'     => $member->name,
            '{{surname}}'  => $member->surname,
            '{{assembly}}' => $member->assembly_relation->assembly_name ?? $member->assembly ?? '',
            '{{cell}}'     => $member->cell ?? '',
            '{{email}}'    => $member->email ?? '',
        ];

        return str_replace(array_keys($replacements), array_values($replacements), $template);
    }

    private function dispatchNextStep(): void
    {
        $nextStep = $this->step + 1;
        if (!isset(self::STEPS[$nextStep])) return;

        $currentDelay = self::STEPS[$this->step]['delay'];
        $nextDelay    = self::STEPS[$nextStep]['delay'];
        $delayDays    = $nextDelay - $currentDelay;

        self::dispatch($this->member, $nextStep)
            ->delay(now()->addDays($delayDays));
    }

    public function failed(\Throwable $exception): void
    {
        Log::error("Onboarding job failed permanently for member #{$this->member->member_id}, step {$this->step}", [
            'error' => $exception->getMessage(),
        ]);
    }
}
