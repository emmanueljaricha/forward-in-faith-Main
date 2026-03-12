# Sprint 7 — POPIA Compliance & Security (10 Stories)

SDS Part 1 F5.4–F5.5 | SDS Part 3 Group 11 | SDS Part 4 §2.3–2.4

**Pre-requisites:** Sprint 6 complete (AuditService, all data access patterns).

---

## S7.1 — Data Subject Access Request (DSAR)

### Task
Implement GET `/api/v1/members/{id}/data-export`.

### Instructions
1. Admin-only. Rate limit: 5 per admin per day.
2. Dispatch `app/Jobs/GenerateDsarExport.php`:
   - Query ALL data for this member: people_info, tithes, pledges, honour_pledges, cell_group_memberships, cell_group_activities, announcements received, consents, audit_logs where record_id matches.
   - PII unmasked (this is for the data subject).
   - Package as JSON files in ZIP: `member.json`, `tithes.json`, `pledges.json`, `consents.json`, `audit_trail.json`.
   - Store ZIP: `storage/app/dsar/dsar_{member_id}_{date}.zip`.
3. Return 202 `{ job_id }` → poll `/jobs/{id}/status` → when complete, `download_url` populated.
4. ZIP expires after 72 hours (cleanup job).
5. Audit log: `dsar_export`.

### Acceptance Criteria
- [ ] ZIP contains all member data across all tables
- [ ] Rate limited to 5/day per admin
- [ ] Download URL works
- [ ] Audit logged
- [ ] ZIP auto-deletes after 72 hours

---

## S7.2 — Right to Erasure

### Task
Implement DELETE `/api/v1/members/{id}/right-to-erasure`.

### Instructions
1. Admin-only. Request: `{ admin_password }` (re-authentication required).
2. Pre-step: auto-generate DSAR export (for legal retention, 5 years).
3. Anonymize member record:
   - name → "ERASED", surname → "ERASED"
   - email, cell, telephone, address, dob → NULL
   - Nationality, native_language → NULL
4. Anonymize related records:
   - tithing: firstname/surname → "ERASED" (keep amount, date, receipt — tax compliance)
   - pledges: firstname/surname → "ERASED"
5. Remove from cell group assignments.
6. Revoke all consents.
7. Set status_level = 'Inactive', membership_type = 'Erased'.
8. member_id retained (tombstone — prevents re-use).
9. Audit log: action = `right_to_erasure` with DSAR archive reference.
10. **IRREVERSIBLE** — include confirmation warning.

### Acceptance Criteria
- [ ] Wrong admin password → 401
- [ ] DSAR archive auto-generated before erasure
- [ ] All PII nullified/anonymized
- [ ] Financial amounts preserved (regulatory)
- [ ] Cell group assignments removed
- [ ] Consents revoked
- [ ] Audit logged with reference to DSAR archive
- [ ] Cannot be undone

---

## S7.3 — Consent Management API

### Task
Implement consent endpoints.

### Instructions
1. GET `/api/v1/members/{id}/consents` — list all consent records for member.
2. POST `/api/v1/members/{id}/consents` — `{ type: "sms|email|data_processing|marketing" }`. Records: given_at, given_via (web_form/admin_override), given_ip, terms_version.
3. DELETE `/api/v1/members/{id}/consents/{type}` — Admin-only. Sets revoked_at, revoked_via.
4. Model: `app/Models/Consent.php`.

### Acceptance Criteria
- [ ] Consent recorded with timestamp and IP
- [ ] Revocation sets revoked_at (not deleted)
- [ ] Cannot give same consent type twice (UNIQUE constraint)
- [ ] Current consent status queryable

---

## S7.4 — Consent-Aware Sending

### Task
Modify SmsService and email sending to check consent before sending.

### Instructions
1. In `SmsService::send()`, add check: query `consents` table for member + type='sms'. If revoked (revoked_at IS NOT NULL) → skip send, return `SmsResult(false, reason: 'consent_revoked')`.
2. Same for email: check type='email' consent before sending.
3. In `SendBulkSms` job: filter recipients by active consent.
4. In `SendTitheReceipt` job: check both SMS and email consent individually.

### Acceptance Criteria
- [ ] Member with revoked SMS consent → SMS not sent
- [ ] Member with revoked email consent → email not sent
- [ ] Tithe receipt: SMS skipped but email still sent (or vice versa)
- [ ] Bulk SMS: consent-revoked members excluded from count

---

## S7.5 — 90-Day Hard Delete Scheduler

### Task
Create scheduled command for hard-deleting expired soft-deleted records.

### Instructions
1. Create `app/Console/Commands/PurgeDeletedMembers.php`:
   - Query: `people_info WHERE deleted_at < NOW() - INTERVAL {SOFT_DELETE_RETENTION_DAYS} DAY`
   - For each: verify `deletion_schedules` entry exists and `scheduled_for` has passed.
   - Hard delete member record (cascade removes cell_group_memberships).
   - Do NOT delete financial records (tithing, pledges → orphan protection).
   - Mark `deletion_schedules.executed_at = NOW()`.
   - Log summary: "Purged X members".
2. Config: `SOFT_DELETE_RETENTION_DAYS=90` in .env.
3. Schedule in `app/Console/Kernel.php` or `routes/console.php`: `->dailyAt('02:00')`.

### Acceptance Criteria
- [ ] Only purges records past retention period
- [ ] Financial records preserved (orphaned but intact)
- [ ] Runs on schedule daily at 2 AM
- [ ] deletion_schedules updated with executed_at
- [ ] Log output shows count

---

## S7.6 — PII Encryption at Rest

### Task
Ensure all PII fields are encrypted in the database.

### Instructions
1. Verify Member model has `protected $casts = ['cell' => 'encrypted', 'email' => 'encrypted', 'address' => 'encrypted']` (from S2.1).
2. Create migration to encrypt existing plain data: read → encrypt → update (one-time).
3. Verify: direct SQL query shows encrypted blob, not plaintext.
4. Ensure search still works: search by email/cell may need custom implementation (search-index table or partial hash).

### Acceptance Criteria
- [ ] PII stored as encrypted blobs in DB
- [ ] Application reads/writes transparently via Eloquent
- [ ] Direct SQL shows encrypted data

---

## S7.7 — Security Hardening

### Task
Apply production security configuration.

### Instructions
1. `config/cors.php`: restrict allowed_origins to production domain only.
2. Add security headers middleware: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, `Strict-Transport-Security`, `Referrer-Policy: strict-origin-when-cross-origin`.
3. Force HTTPS in production: `URL::forceScheme('https')` when APP_ENV=production.
4. CSRF: ensure Sanctum/CSRF is configured for SPA.
5. Rate limiters: verify all configured per SDS Part 3 Global Conventions.
6. Remove debug routes (health check is fine, but remove any dev-only endpoints).

### Acceptance Criteria
- [ ] Security headers present on all responses
- [ ] CORS only allows production frontend origin
- [ ] HTTPS forced in production
- [ ] Rate limiters active

---

## S7.8 — Privacy Notice on Registration Form

### Task
Add POPIA privacy notice to member registration flow.

### Instructions
1. Member form (MemberForm.jsx): add checkbox "I consent to FIF processing my personal data for church membership purposes as described in our Privacy Policy" with link to policy page.
2. On submit: auto-create consent records for relevant types (data_processing, sms if cell provided, email if email provided).
3. Cannot submit form without checking consent box.

### Acceptance Criteria
- [ ] Consent checkbox required on member form
- [ ] Consent records auto-created
- [ ] Privacy policy link works

---

## S7.9 — Member Financial Summary API

### Task
Implement GET `/api/v1/members/{id}/financial-summary`.

### Instructions
Return: total_tithes (lifetime), tithes_this_year, tithes_this_month, open_pledges_count, open_pledges_total, total_giving (tithes + offerings + contributions). Assembly scoped.

### Acceptance Criteria
- [ ] All totals calculated correctly
- [ ] Assembly scoped

---

## S7.10 — Consent UI (React)

### Instructions
1. On Member Profile page (tab: Privacy): show current consent status per type (sms, email, data_processing, marketing).
2. Toggle switches to give/revoke consent (Admin only).
3. Show consent history: given_at, given_via, revoked_at.
4. Warning dialog on revoke: "Revoking SMS consent will stop all SMS notifications to this member."
