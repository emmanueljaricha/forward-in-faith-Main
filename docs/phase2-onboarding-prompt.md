# Phase 2: F1.7 — New Believer Onboarding Workflow

## Prompt

You are a senior full-stack developer working on the Braeside Church Management System (Laravel 12 + React 18 + TailwindCSS + MySQL). Your task is to implement **F1.7 — New Believer Onboarding Workflow** — the last remaining P1 feature.

---

## Context Files (Read These First)

1. `docs/02-sds/BRAESIDE-SDS-PART1-FEATURES.md` — Lines 560–588: F1.7 acceptance criteria
2. `docs/02-sds/BRAESIDE-SDS-PART3-API-SPEC.md` — Line 154: trigger point in `POST /members`
3. `docs/02-sds/BRAESIDE-SDS-PART4-ARCHITECTURE.md` — Lines 67–80: Job, Event, Listener architecture
4. `app/Http/Controllers/Api/V1/MemberController.php` — `store()` method (trigger point)
5. `app/Services/SmsService.php` — SMS abstraction (Clickatell primary, Log fallback)
6. `app/Services/Sms/LogProvider.php` — Dev-mode SMS provider (logs to file)
7. `app/Http/Controllers/Api/V1/SmsTemplateController.php` — Template CRUD (existing)
8. `app/Services/AuditService.php` — `log()` method for audit trail
9. `app/Http/Controllers/Api/V1/PopiaController.php` — Consent check patterns
10. `routes/api.php` — Current route definitions

---

## SDS Acceptance Criteria (F1.7)

| AC # | Requirement |
|------|-------------|
| AC-1 | Triggered when member registered with `membership_type = 'New Believer'` (via `MemberController::store`) |
| AC-2 | Immediate: send welcome SMS + email (template from `tb_messages` table) |
| AC-3 | Scheduled follow-ups as delayed jobs: |
|       | • **Day 1:** Welcome message (SMS) |
|       | • **Day 3:** "Getting started" guide (email) |
|       | • **Day 7:** Cell group invitation (SMS + email) |
|       | • **Day 14:** Check-in message (SMS) |
|       | • **Day 30:** Follow-up + survey link (email) |
| AC-4 | Templates stored in `sms_templates` table, editable by Admin |
| AC-5 | Member can opt-out: if `sms_consent = false` in `consents` table → cancel remaining messages |
| AC-6 | If member's cell or email is missing, skip that channel (don't fail the job) |
| AC-7 | Dashboard widget: "New Believers This Month" count + onboarding progress |
| AC-8 | Audit log: `action = 'onboarding_message_sent'` per message |

### Error Handling

| Scenario | Behavior |
|----------|----------|
| Failed SMS | Retry once after 1 hour, then log and skip |
| Failed email | Retry once after 30 minutes, then log and skip |
| Member deleted mid-onboarding | Cancel all pending scheduled jobs |

---

## Existing Patterns (Follow These Exactly)

### 1. SmsService (already exists)
```php
// app/Services/SmsService.php
// Usage: app(SmsService::class)->send($phone, $message): SmsResult
// In dev mode, uses LogProvider (logs to file instead of sending)
// SmsResult has: success (bool), messageId, error, provider
```

### 2. AuditService (already exists)
```php
// app/Services/AuditService.php  
// Usage: $this->audit->log($action, $table, $recordId, $oldValues, $newValues, $changed);
// Injected via constructor DI in controllers: __construct(AuditService $audit)
```

### 3. SmsTemplateController (already exists)
```php
// Templates use {{variable}} placeholders, e.g. "Welcome {{name}} {{surname}} to our church!"
// Template preview endpoint replaces placeholders with sample data
// Templates are in `sms_templates` table (existing) or `tb_messages` table (DDL)
```

### 4. MemberController::store() — The Trigger Point
```php
// After $member = Member::create($data), add:
// if ($data['membership_type'] === 'New Believer') {
//     NewBelieverOnboardingJob::dispatch($member);
// }
```

### 5. Consent Checking (existing PopiaController pattern)
```php
// Check: DB::table('consents')
//   ->where('member_id', $memberId)
//   ->where('type', 'sms')
//   ->whereNull('revoked_at')
//   ->exists();
```

---

## Implementation Plan

### Step 1: Create the Onboarding Job

**File:** `app/Jobs/NewBelieverOnboardingJob.php` [NEW]

```
Class: NewBelieverOnboardingJob implements ShouldQueue
Properties: $member (Member model), $step (int, 0-4)
Constructor: __construct(Member $member, int $step = 0)

Logic per step:
  Step 0 (Day 0 — immediate): Welcome SMS + email
  Step 1 (Day 3): "Getting started" guide email
  Step 2 (Day 7): Cell group invitation SMS + email  
  Step 3 (Day 14): Check-in SMS
  Step 4 (Day 30): Follow-up + survey email

Each step should:
  1. Check if member still exists (not soft-deleted)
  2. Check if member has sms/email consent (from consents table)
  3. Load template from sms_templates by slug (e.g., 'onboarding_welcome', 'onboarding_day3')
  4. Replace {{name}}, {{surname}} placeholders
  5. Send via SmsService (if SMS step and cell exists and consent granted)
  6. Send via Mail (if email step and email exists and consent granted)
  7. Log audit entry: action='onboarding_message_sent', table='people_info'
  8. Dispatch the next step with appropriate delay

Retry: $tries = 2, $backoff = [3600] for SMS, [1800] for email
```

### Step 2: Create an Artisan-Dispatchable Event (Optional, Recommended)

**File:** `app/Events/NewBelieverRegistered.php` [NEW]
**File:** `app/Listeners/DispatchOnboardingWorkflow.php` [NEW]

```
Event: NewBelieverRegistered — carries $member
Listener: DispatchOnboardingWorkflow
  - Dispatches NewBelieverOnboardingJob($member, step: 0)
  - Register in EventServiceProvider
```

> If you prefer simplicity, skip the Event/Listener and dispatch directly from MemberController::store().

### Step 3: Create a Mailable for Email Steps

**File:** `app/Mail/OnboardingEmail.php` [NEW]

```
Properties: $subject, $body, $memberName
Constructor: __construct(string $subject, string $body, string $memberName)
Uses a simple text/HTML view: resources/views/emails/onboarding.blade.php
```

**File:** `resources/views/emails/onboarding.blade.php` [NEW]

```
Basic HTML email layout with:
  - Church logo header
  - Personalized greeting: "Dear {{name}}"
  - Dynamic body content (from template)
  - Footer with unsubscribe note
```

### Step 4: Seed Onboarding SMS Templates

**File:** `database/seeders/OnboardingTemplateSeeder.php` [NEW]

Seed 5 templates into `sms_templates` table:

| slug | type | subject | content |
|------|------|---------|---------|
| `onboarding_welcome` | sms+email | Welcome to FIF! | `Welcome {{name}} {{surname}}! We are excited to have you join our church family. God bless you!` |
| `onboarding_getting_started` | email | Getting Started Guide | `Dear {{name}}, here is your getting started guide for your journey with us...` |
| `onboarding_cell_group` | sms+email | Join a Cell Group | `Hi {{name}}, we'd love for you to join a cell group near you. Cell groups meet weekly...` |
| `onboarding_checkin` | sms | How are you doing? | `Hi {{name}}, it's been 2 weeks since you joined us. We'd love to hear how you're doing!` |
| `onboarding_followup` | email | 30-Day Follow-up | `Dear {{name}}, it's been a month since you joined. We'd love your feedback...` |

### Step 5: Wire the Trigger in MemberController::store()

**File:** `app/Http/Controllers/Api/V1/MemberController.php` [MODIFY]

After the line `$member = Member::create($data);` and the audit log call, add:

```php
// F1.7 — New Believer Onboarding
if ($data['membership_type'] === 'New Believer') {
    \App\Jobs\NewBelieverOnboardingJob::dispatch($member, 0);
}
```

### Step 6: Add Dashboard Widget Data

**File:** `app/Http/Controllers/Api/V1/DashboardController.php` [MODIFY]

Add a query to the `stats()` method response:

```php
'new_believers_this_month' => DB::table('people_info')
    ->where('membership_type', 'New Believer')
    ->whereNull('deleted_at')
    ->where('created_at', '>=', now()->startOfMonth())
    ->count(),
```

### Step 7: Cancel Jobs on Member Deletion

**File:** `app/Http/Controllers/Api/V1/MemberController.php` [MODIFY]

In the `destroy()` method, after soft-deleting, cancel any pending onboarding jobs:

```php
// Cancel pending onboarding jobs for this member
DB::table('jobs')
    ->where('payload', 'like', '%NewBelieverOnboardingJob%')
    ->where('payload', 'like', '%"member_id":' . $id . '%')
    ->delete();
```

---

## Verification Plan

### 1. Manual Test (Development)
```bash
# Start queue worker
php artisan queue:work --tries=3

# Create a New Believer via API
curl -X POST http://localhost:8000/api/v1/members \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","surname":"Believer","email":"test@example.com","cell":"+27612345678","gender":"M","dob":"2000-01-01","membership_type":"New Believer","assembly_id":1}'

# Check queue worker output for:
# 1. Immediate: Welcome SMS logged + email sent
# 2. Verify audit_log entry with action='onboarding_message_sent'

# Check dashboard stats include new_believers_this_month
curl http://localhost:8000/api/v1/dashboard/stats -H "Authorization: Bearer $TOKEN"
```

### 2. Unit Tests
```
- Test job dispatches when membership_type = 'New Believer'
- Test job does NOT dispatch when membership_type = 'Full Member'
- Test job skips SMS when cell is null
- Test job skips email when email is null
- Test job stops when member is soft-deleted
- Test job stops when sms_consent is revoked
- Test each step dispatches the next step with correct delay
- Test audit log entry created per message
```

### 3. Integration Test
```
- Create member via API with membership_type='New Believer'
- Assert job was dispatched (Queue::fake)
- Assert audit log contains 'onboarding_message_sent'
- Delete member, assert pending jobs cancelled
```

---

## Important Notes

1. **Queue driver in dev:** The `.env` likely has `QUEUE_CONNECTION=sync` or `database`. For delayed jobs to work, use `database` and run `php artisan queue:work`.
2. **SMS in dev:** The `SmsService` uses `LogProvider` by default (logs SMS to `storage/logs/laravel.log`). No real SMS is sent.
3. **Email in dev:** Use `MAIL_MAILER=log` to log emails to file, or `array` for test assertions.
4. **Do NOT re-trigger on edit:** If a member's `membership_type` is changed TO 'New Believer' via an UPDATE, do NOT trigger onboarding (only on initial creation — F1.7 AC-1 + SDS note line 118).
5. **Template placeholders:** Use `{{name}}`, `{{surname}}`, `{{assembly}}` — match the pattern in `SmsTemplateController::preview()`.
6. **Consent model exists:** The `Consent` model and `consents` table are already in place. Check `type='sms'` and `type='email'` with `whereNull('revoked_at')`.
