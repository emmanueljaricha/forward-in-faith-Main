# Sprint 3 — Tithes & SMS (11 Stories)

All stories relate to SDS Part 1 F2.1, SDS Part 3 API Group 3 (Tithes) and Group 14 (SMS Templates), SDS Part 4 SMS Interface.

**Pre-requisites:** Sprint 2 complete (Member model, MemberService, lookups).

---

## S3.1 — Record Tithe

### Task
Implement POST `/api/v1/tithes`.

### Instructions
1. Create `app/Http/Controllers/Api/V1/TitheController.php` → `store()`.
2. Create `app/Models/Tithe.php` (table: `tithing`, PK: `tithe_id`). Relationships: `belongsTo(Member::class)`.
3. Create `app/Services/TitheService.php` → `recordTithe(array $data, User $user)` — see SDS Part 4 §1.2 for full implementation.
4. Create `app/Http/Requests/Tithe/StoreTitheRequest.php`:
   - member_id: required, exists in people_info, not deleted, not suspended
   - amount: required, numeric, gt:0, lte:999999.99
   - date_paid: required, date, before_or_equal:today, after:1 year ago
   - payment_mode: required, exists in payment_mode table
5. Receipt number generation: `RCPT-{ASSEMBLY_CODE}-{YYYY}-{MM}-{NNNNN}` — must be atomic (use DB lock or sequence).
6. Denormalize: copy member firstname, surname, assembly fields into tithe record.
7. Dispatch `SendTitheReceipt` job (async).
8. Audit log: `tithe_recorded`.
9. Return 201 with `{ tithe_id, receipt, member_name, amount, sms_queued, email_queued }`.

### Acceptance Criteria
- [ ] Valid data → 201 with receipt number
- [ ] Receipt number unique (test 10 concurrent inserts)
- [ ] Suspended member → 400
- [ ] Amount ≤ 0 → 422
- [ ] Future date → 422
- [ ] SendTitheReceipt job dispatched
- [ ] Audit logged

---

## S3.2 — List Tithes

### Task
Implement GET `/api/v1/tithes`.

### Instructions
1. Paginated list filtered by assembly scope.
2. Query params: `?member_id=`, `&from=`, `&to=`, `&payment_mode=`, `&page=`, `&per_page=`, `&sort=date_paid&order=desc`.
3. Return: tithe_id, member_name, amount, date_paid, receipt, payment_mode, sms_sent, email_sent.

### Acceptance Criteria
- [ ] Paginated results
- [ ] Date range filter works
- [ ] Assembly scoped

---

## S3.3 — View Tithe Detail

### Task
Implement GET `/api/v1/tithes/{id}`.

### Instructions
Return single tithe with member details and receipt PDF link if generated.

### Acceptance Criteria
- [ ] Returns full tithe detail
- [ ] 404 for non-existent
- [ ] Assembly scoped

---

## S3.4 — Download PDF Receipt

### Task
Implement GET `/api/v1/tithes/{id}/receipt`.

### Instructions
1. Create `app/Services/ReceiptService.php` → `generateReceipt(Tithe $tithe, Member $member): string`.
2. Use `barryvdh/laravel-dompdf` to generate branded PDF:
   - Church header/logo placeholder
   - Member name, tithe amount, date, receipt no, payment mode
   - "Thank you for your faithful giving" message
   - Footer with church contact info
3. Store at `storage/app/receipts/RCPT-XXXX.pdf`.
4. Return file download response with `Content-Type: application/pdf`.

### Acceptance Criteria
- [ ] PDF generates with correct data
- [ ] File downloadable via GET endpoint
- [ ] Branded layout with church header

---

## S3.5 — SMS Service (Clickatell + BulkSMS)

### Task
Implement SMS provider abstraction with fallback. See SDS Part 4 §1.2 for interface.

### Instructions
1. Create `app/Services/Contracts/SmsProviderInterface.php` — `send(phone, message): SmsResult`.
2. Create `app/Services/Sms/ClickatellProvider.php` — Clickatell REST API integration.
3. Create `app/Services/Sms/BulkSmsProvider.php` — BulkSMS API integration.
4. Create `app/Services/Sms/LogProvider.php` — logs to file for testing.
5. Create `app/Services/SmsService.php` — tries primary, falls back to secondary.
6. Create `config/sms.php`:
   ```php
   'default' => env('SMS_PROVIDER', 'log'),
   'fallback' => env('SMS_FALLBACK', null),
   'clickatell' => ['api_key' => env('SMS_CLICKATELL_API_KEY'), 'from' => env('SMS_CLICKATELL_FROM')],
   'bulksms' => ['token_id' => env('SMS_BULKSMS_TOKEN_ID'), 'token_secret' => env('SMS_BULKSMS_TOKEN_SECRET')],
   ```
7. Register providers in `AppServiceProvider`.

### Acceptance Criteria
- [ ] SmsService sends via configured primary provider
- [ ] Falls back to secondary on primary failure
- [ ] `SMS_PROVIDER=log` → messages logged to file (for dev)
- [ ] Timeout: 10s per request
- [ ] Returns SmsResult with messageId on success

---

## S3.6 — Email Service (Branded Template)

### Task
Create branded email templates for tithe receipts.

### Instructions
1. Create Laravel Mailable: `app/Mail/TitheReceiptMail.php`.
2. Blade template: `resources/views/emails/tithe-receipt.blade.php`.
3. HTML email with: church logo placeholder, member name, amount, date, receipt no, footer.
4. Subject: "Your Tithe Receipt — {receipt_no}"
5. Send via SMTP (config from .env).

### Acceptance Criteria
- [ ] Email sends with correct data
- [ ] HTML template renders properly in email clients
- [ ] Testable with `Mail::fake()`

---

## S3.7 — Receipt Number Generation

### Task
Implement atomic receipt number generation.

### Instructions
1. In `ReceiptService`, implement `generateReceiptNumber(int $assemblyId): string`.
2. Format: `RCPT-{CODE}-{YYYY}-{MM}-{NNNNN}` where CODE = first 2 chars of assembly name uppercased, NNNNN = zero-padded sequential per assembly per month.
3. Use `DB::transaction()` with `lockForUpdate()` to prevent collisions.
4. Query max existing receipt for this assembly+month, increment.

### Acceptance Criteria
- [ ] Generates correct format
- [ ] No collisions under concurrency (test with parallel requests)
- [ ] Resets counter per month

---

## S3.8 — Tithe Receipt Background Job

### Task
Create `SendTitheReceipt` queued job. See SDS Sprint Plan S3.8 for detailed AC.

### Instructions
1. Create `app/Jobs/SendTitheReceipt.php` (implements ShouldQueue).
2. Properties: `$tries = 3`, `$backoff = [60, 300, 600]`, `$timeout = 30`.
3. `handle()`: Load SMS template (name='tithe_receipt') → parse placeholders → send SMS (skip if no cell or SMS consent revoked) → send email (skip if no email) → generate PDF → update tithe record (sms_sent, email_sent, receipt_pdf).
4. `failed()`: Log error, update tithe sms_sent=false. Do NOT rollback the tithe record.

### Acceptance Criteria
- [ ] Job dispatched and processed by queue worker
- [ ] SMS sent via SmsService
- [ ] Email sent via TitheReceiptMail
- [ ] PDF generated and stored
- [ ] Tithe record updated with delivery status
- [ ] Failed SMS doesn't rollback tithe

---

## S3.9 — SMS Templates CRUD

### Task
Implement SMS template management API (Admin only).

### Instructions
1. GET `/api/v1/sms-templates` — list all templates.
2. GET `/api/v1/sms-templates/{id}` — get template detail.
3. PUT `/api/v1/sms-templates/{id}` — update template content/subject.
4. POST `/api/v1/sms-templates/{id}/preview` — accept `{ name: "John", amount: 500, date: "2026-03-09" }` and return rendered template with placeholders replaced.
5. Template placeholders: `{{name}}`, `{{surname}}`, `{{amount}}`, `{{date}}`, `{{receipt}}`, `{{assembly}}`, `{{purpose}}`, `{{due_date}}`.

### Acceptance Criteria
- [ ] Admin can list and update templates
- [ ] Preview replaces placeholders with sample data
- [ ] Updated template used by subsequent jobs

---

## S3.10 — Tithe Form Page (React)

### Task
Create React tithe recording form. See SDS Part 4 §1.3 TitheForm example.

### Instructions
1. Create `resources/js/pages/Finance/TitheForm.jsx` — see SDS Part 4 code example.
2. MemberAutocomplete: search members by name/surname, select from dropdown.
3. Fields: amount (number), date_paid (date, default today), payment_mode (dropdown from lookups).
4. On success: show receipt number, option to print/download PDF.
5. React Hook Form + useMutation.

### Acceptance Criteria
- [ ] Member autocomplete works
- [ ] Form submits and shows receipt number
- [ ] PDF downloadable after recording

---

## S3.11 — Tithe List Page (React)

### Task
Create React tithe list page.

### Instructions
1. Create `resources/js/pages/Finance/TitheList.jsx`.
2. DataTable: Member, Amount, Date, Receipt No, Payment Mode, SMS Status.
3. Filters: date range, member search, payment mode.
4. Click receipt number → download PDF.

### Acceptance Criteria
- [ ] Table with paginated tithes
- [ ] Date range filter
- [ ] Receipt PDF downloadable
