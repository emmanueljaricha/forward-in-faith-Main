# BRAESIDE REWRITE — SPRINT PLAN (Part B: Sprints 5–8)

**Continued from Part A (Sprints 0–4)**

---

# SPRINT 5 — ANNOUNCEMENTS, DASHBOARD & ONBOARDING (Weeks 9–10)

**Objective:** Enable bulk SMS announcements, build the executive dashboard, and implement the new believer onboarding workflow.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S5.1 | Send SMS Announcement (bulk) | 8 | P1 | F4.1, API #42 |
| S5.2 | Preview Announcement Recipients | 2 | P1 | API #44 |
| S5.3 | View Announcement History | 3 | P2 | F4.2, API #41,43 |
| S5.4 | SMS Delivery Tracking (per-recipient log) | 5 | P1 | announcement_sms_log |
| S5.5 | SMS Webhook (delivery reports) | 3 | P2 | API #81 |
| S5.6 | Dashboard: KPI Cards | 5 | P1 | F5.3, API #53 |
| S5.7 | Dashboard: Member Growth Chart | 3 | P1 | API #54 |
| S5.8 | Dashboard: Tithe Trend Chart | 3 | P1 | API #55 |
| S5.9 | New Believer Onboarding Workflow | 5 | P1 | F1.7 |
| S5.10 | Announcement Page (React) | 5 | P1 | — |
| S5.11 | Dashboard Page (React) | 5 | P1 | — |
| **Total** | | **47** | | |

### S5.1 — Send SMS Announcement
**As a** Church Admin, **I want to** send a bulk SMS to selected groups **so that** members receive timely communications.

**Acceptance Criteria:**
1. POST `/api/v1/announcements` with: `announcement` (text, max 480 chars), `target_church_titles` (array), `target_assembly_ids` (array), optional `scheduled_at`
2. Pre-check: user has `announcements.send` permission
3. Character counter on form (160=1 SMS, 320=2 SMS, 480=3 SMS)
4. Background job queries `people_info WHERE church_title IN (:titles) AND assembly_id IN (:assemblies) AND cell IS NOT NULL AND deleted_at IS NULL AND consent.sms NOT revoked`
5. Individual SMS sends queued (max 10 concurrent, 100/min rate limit)
6. Per-recipient status logged in `announcement_sms_log`
7. Response 202: `{ announcement_id, estimated_recipients, status: "queued" }`
8. Individual failures don't stop batch — logged per-recipient
9. Audit log with recipient count

### S5.6 — Dashboard: KPI Cards
**As a** Church Admin, **I want to** see key metrics at a glance **so that** I have an operational overview.

**Acceptance Criteria:**
1. GET `/api/v1/dashboard/stats` returns: total_members, new_members_this_month, total_tithes_this_month, total_offerings_this_month, active_cell_groups, pending_pledges
2. Data scoped by user's assembly (Admin sees all)
3. React KpiCard components: icon, label, value, trend indicator (↑↓)
4. Quick action buttons: Add Member, Record Tithe, Send SMS

### S5.9 — New Believer Onboarding
**As a** Church Admin, **I want** new believers to auto-receive welcome messages **so that** they feel supported.

**Acceptance Criteria:**
1. Triggered when member created with `membership_type = 'New Believer'`
2. Immediate: welcome SMS + email (from templates)
3. Scheduled: Day 3 email, Day 7 SMS+email (cell group invite), Day 14 SMS, Day 30 email
4. All messages dispatched as delayed queue jobs
5. Member can opt-out: revoking SMS consent cancels pending jobs
6. Missing cell/email → skip that channel (no failure)
7. Member deleted → cancel all pending scheduled jobs
8. Failed sends: retry once, then log and skip

**Sprint 5 DoD:**
- [ ] Bulk SMS working end-to-end with delivery tracking
- [ ] Dashboard showing live KPIs and charts
- [ ] New believer onboarding dispatching scheduled messages
- [ ] Consent-aware sending (skip members with revoked SMS consent)

---

# SPRINT 6 — REPORTS, AUDIT LOG & IMPORT (Weeks 11–12)

**Objective:** All 5 reports generating in JSON/PDF/Excel, audit log viewer for admins, and bulk member import.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S6.1 | Member Report | 5 | P2 | F6.1, API #56 |
| S6.2 | Tithe Report | 5 | P2 | F6.2, API #57 |
| S6.3 | Offering Report | 3 | P2 | F6.3, API #58 |
| S6.4 | Cell Group Activity Report | 3 | P2 | F6.4, API #59 |
| S6.5 | Sunday Services Report | 3 | P2 | F6.5, API #60 |
| S6.6 | Record Sunday Service | 3 | P2 | F7.1 |
| S6.7 | Report PDF Export Engine (DomPDF/Snappy) | 5 | P2 | — |
| S6.8 | Report Excel Export (Laravel Excel) | 3 | P2 | — |
| S6.9 | Audit Log Viewer | 5 | P2 | F5.2, API #51-52 |
| S6.10 | Bulk Member Import | 8 | P2 | F1.6, API #15 |
| S6.11 | Async Job Status Polling | 3 | P1 | API #80 |
| S6.12 | Report Pages (React) | 5 | P2 | — |
| S6.13 | Audit Log Page (React) | 3 | P2 | — |
| **Total** | | **54** | | |

### S6.1 — Member Report
**As a** Church Admin, **I want to** generate a member report **so that** I can analyze membership data.

**Acceptance Criteria:**
1. GET `/api/v1/reports/members?from=...&to=...&format=json|pdf|xlsx`
2. Filters: assembly, membership_type (multi), church_title (multi), join_date range, status_level, gender, cell_group
3. Columns: Name, Surname, Email, Cell, Join Date, Type, Status, Church Title, Assembly, Cell Group
4. Summary: total members matching filter
5. Aggregations: breakdown by membership_type (pie), gender (bar), join_date (trend)
6. PDF: landscape A4, company header, filter criteria shown, page numbers
7. Excel: sheet "Members Report", all columns, filter criteria in header row
8. Data scoped by assembly

### S6.9 — Audit Log Viewer
**As an** Admin, **I want to** view the audit trail **so that** I can track all system changes.

**Acceptance Criteria:**
1. GET `/api/v1/audit-log?from=...&to=...&user=...&table=...&action=...`
2. Paginated list: datetime, IP, user, table, action, description (truncated)
3. Click to expand: full field changes (old_values → new_values from JSON)
4. Admin-only access (403 for non-admin)
5. Immutable: no edit/delete endpoints
6. Export to CSV: GET `/api/v1/audit-log/export`
7. PII masked in display: `email: j***@example.com`

### S6.10 — Bulk Member Import
**As a** Church Admin, **I want to** import members from Excel **so that** I can migrate data.

**Acceptance Criteria:**
1. POST `/api/v1/members/import` — upload .xlsx/.csv (max 5MB, max 1000 rows)
2. Column mapping step: map spreadsheet columns to member fields
3. Validation preview: green (valid) vs red (invalid) rows with error details
4. Import runs as background job → returns `{ job_id, status: "processing" }`
5. Poll GET `/api/v1/jobs/{id}/status` for progress: `{ total, completed, failed }`
6. On completion: summary email to admin
7. Download error report as CSV
8. Duplicate detection per row (email match)
9. Default membership_type = 'Full Member' unless specified

### S6.6 — Record Sunday Service
**As a** Church Admin, **I want to** record service details **so that** the church has a permanent record.

**Acceptance Criteria:**
1. POST with: date, speaker (autocomplete), topic, summary, new_believers, visitors, attendance, tithes, freewill_offering
2. One record per assembly per date (UNIQUE constraint)
3. Edit allowed within 7 days; locked after
4. Audit log: `service_recorded`

**Sprint 6 DoD:**
- [ ] All 5 reports generating in JSON, PDF, and Excel
- [ ] Audit log viewer with filtering and export
- [ ] Bulk import working with preview and error handling
- [ ] Sunday service recording complete
- [ ] Async job status polling working for imports and reports

---

# SPRINT 7 — POPIA COMPLIANCE & SECURITY (Week 13)

**Objective:** Implement all POPIA compliance features, consent management, security hardening, and data retention automation.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S7.1 | Data Subject Access Request (DSAR) | 5 | P1 | F5.4, API #75 |
| S7.2 | Right to Erasure | 5 | P1 | F5.5, API #76 |
| S7.3 | Consent Management API | 5 | P1 | API #77-79 |
| S7.4 | Consent-Aware Sending (SMS/Email) | 3 | P1 | — |
| S7.5 | 90-Day Hard Delete Scheduler | 3 | P1 | deletion_schedules |
| S7.6 | PII Encryption at Rest (cell, email, address) | 3 | P1 | Part 4 §2.3 |
| S7.7 | Security Hardening (HTTPS, CSRF, CORS, headers) | 3 | P1 | Part 4 §2.3 |
| S7.8 | Privacy Notice on Registration Form | 2 | P1 | POPIA #3 |
| S7.9 | Member Financial Summary API | 3 | P1 | API #17 |
| S7.10 | Consent UI (React) | 3 | P1 | — |
| **Total** | | **35** | | |

### S7.1 — Data Subject Access Request
**As an** Admin, **I want to** export all data about a member **so that** I can fulfill a POPIA request.

**Acceptance Criteria:**
1. GET `/api/v1/members/{id}/data-export` → 202 with `{ job_id }`
2. Background job generates ZIP containing: member JSON, all tithes, pledges, cell group history, audit entries, consent records
3. PII unmasked (raw data for the subject)
4. Download as `dsar_{member_id}_{date}.zip`
5. Rate limit: 5 per admin per day (429 if exceeded)
6. Audit log: `dsar_export`

### S7.2 — Right to Erasure
**As an** Admin, **I want to** permanently anonymize a member **so that** I can fulfill a POPIA erasure request.

**Acceptance Criteria:**
1. DELETE `/api/v1/members/{id}/right-to-erasure` with `{ admin_password }` re-auth
2. Two-step: warning dialog → password confirmation
3. Auto-generates DSAR archive first (for legal retention, 5 years)
4. Anonymize: name→"ERASED", email/cell/address/dob→null
5. Anonymize tithing: firstname/surname→"ERASED" (keep amounts for tax)
6. Remove from cell group assignments
7. Revoke all consents
8. Financial amounts preserved (regulatory compliance)
9. Member ID retained as tombstone
10. Audit log: `right_to_erasure`
11. CANNOT be undone

### S7.5 — 90-Day Hard Delete Scheduler
**AC:**
1. Laravel scheduled command runs daily at 02:00 AM
2. Queries `people_info WHERE deleted_at < NOW() - INTERVAL 90 DAY`
3. For each: creates `deletion_schedules` record, hard deletes member
4. Financial records (tithes, pledges) NOT deleted — orphan protection
5. Configurable retention period via `SOFT_DELETE_RETENTION_DAYS=90` in .env

**Sprint 7 DoD:**
- [ ] DSAR export generating and downloadable
- [ ] Right to Erasure anonymizing all PII correctly
- [ ] Consent tracking working (give/revoke per channel)
- [ ] SMS/email sending respects consent status
- [ ] 90-day auto-purge running on schedule
- [ ] PII encrypted at rest in database
- [ ] Security headers configured for production

---

# SPRINT 8 — UAT, POLISH & DEPLOYMENT (Week 14)

**Objective:** Final testing, bug fixes, performance optimization, data migration, and production deployment.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S8.1 | End-to-End Test Suite (Dusk/Playwright) | 8 | P1 | Part 4 §4.1 |
| S8.2 | Performance Testing (100 concurrent users) | 3 | P1 | — |
| S8.3 | Data Migration Script (legacy → new) | 8 | P1 | — |
| S8.4 | Legacy Password Migration (plaintext → bcrypt) | 3 | P1 | — |
| S8.5 | Production Environment Setup | 3 | P1 | — |
| S8.6 | Monitoring Setup (Sentry, queue health) | 3 | P1 | Part 4 §3.3 |
| S8.7 | Backup Strategy Implementation | 2 | P1 | Part 4 §3.4 |
| S8.8 | User Acceptance Testing (UAT) | 5 | P1 | — |
| S8.9 | Bug Fixes from UAT | 8 | P1 | — |
| S8.10 | Documentation (README, API docs, deployment guide) | 3 | P2 | — |
| **Total** | | **46** | | |

### S8.1 — E2E Test Suite
**AC:**
1. Happy-path tests for: login → add member → record tithe → view receipt → send SMS
2. Pledge lifecycle: create → pay → honour (balance = 0)
3. Cell group: create → assign members → record activity
4. Admin: create user → assign role → verify access restrictions
5. DSAR: export → verify ZIP contents
6. All tests pass in CI pipeline

### S8.3 — Data Migration Script
**AC:**
1. PHP artisan command: `php artisan migrate:legacy`
2. Connect to legacy `zaoga` database, read all tables
3. Map legacy schema → new schema (handle column renames, type changes)
4. Migrate: members, tithes, pledges, offerings, cell groups, users, audit log
5. Migrate geographic hierarchy (countries, provinces, districts, regions, assemblies)
6. Skip invalid records; log to `migration_errors.csv`
7. Dry-run mode: `--dry-run` flag shows what would migrate without writing
8. Idempotent: can re-run without duplicating data

### S8.4 — Legacy Password Migration
**AC:**
1. Legacy passwords stored in plaintext
2. Migration script reads each user's plaintext password
3. Hash with bcrypt (cost=12) and update `administrators.password`
4. Verify: user can login with original password after migration
5. Log: "Migrated X user passwords"
6. Delete any stored plaintext references

### S8.8 — User Acceptance Testing
**AC:**
1. Deploy to staging environment
2. Provide UAT checklist to client covering all 27 features
3. Client tests each feature with real-world data
4. Log all feedback/bugs in tracking system
5. Fix critical bugs before production go-live
6. Sign-off from client on UAT completion

**Sprint 8 DoD:**
- [ ] All E2E tests passing
- [ ] Legacy data migrated successfully
- [ ] Passwords migrated from plaintext to bcrypt
- [ ] Production environment deployed and accessible
- [ ] Monitoring active (errors, queues, SMS delivery)
- [ ] Daily backups configured and tested
- [ ] Client UAT sign-off received
- [ ] README and deployment guide complete

---

# PROJECT SUMMARY

## Total Story Count

| Sprint | Focus | Stories | Points | Duration |
|--------|-------|---------|--------|----------|
| **S0** | Bootstrap | 7 | 13 | 3 days |
| **S1** | Auth & Users | 13 | 46 | 2 weeks |
| **S2** | Members | 12 | 59 | 2 weeks |
| **S3** | Tithes & SMS | 11 | 50 | 2 weeks |
| **S4** | Pledges & Cell Groups | 13 | 45 | 2 weeks |
| **S5** | Announcements & Dashboard | 11 | 47 | 2 weeks |
| **S6** | Reports & Import | 13 | 54 | 2 weeks |
| **S7** | POPIA & Security | 10 | 35 | 1 week |
| **S8** | UAT & Deployment | 10 | 46 | 1 week |
| **TOTAL** | | **100 stories** | **395 points** | **~14 weeks** |

## Feature Coverage

| SDS Feature | Sprint | Status |
|-------------|--------|--------|
| F1.1 View Members | S2 | ✅ |
| F1.2 Add Member | S2 | ✅ |
| F1.3 Edit Member | S2 | ✅ |
| F1.4 Soft Delete | S2 | ✅ |
| F1.5 Member Profile | S2 | ✅ |
| F1.6 Bulk Import | S6 | ✅ |
| F1.7 New Believer Onboarding | S5 | ✅ |
| F2.1 Record Tithe | S3 | ✅ |
| F2.2 Record Offering | S4 | ✅ |
| F2.3 Create Pledge | S4 | ✅ |
| F2.4 Honour Pledge | S4 | ✅ |
| F3.1 Manage Cell Groups | S4 | ✅ |
| F3.2 Assign Members | S4 | ✅ |
| F3.3 Record Activity | S4 | ✅ |
| F4.1 Send SMS Announcement | S5 | ✅ |
| F4.2 View SMS History | S5 | ✅ |
| F5.1 User Management | S1 | ✅ |
| F5.2 Audit Log Viewer | S6 | ✅ |
| F5.3 Dashboard | S5 | ✅ |
| F5.4 DSAR | S7 | ✅ |
| F5.5 Right to Erasure | S7 | ✅ |
| F6.1-F6.5 Reports (all 5) | S6 | ✅ |
| F7.1 Sunday Services | S6 | ✅ |
| **27/27 features covered** | | ✅ |

## Key Milestones

| Week | Milestone | Deliverable |
|------|-----------|-------------|
| W2 | **Auth Complete** | Users can login, admin can manage users |
| W4 | **Members Complete** | Full member CRUD with validation |
| W6 | **Finance MVP** | Tithes with SMS receipts working |
| W8 | **Core Complete** | All CRUD features functional |
| W10 | **Communications** | Bulk SMS + Dashboard live |
| W12 | **Feature Complete** | All 27 features built |
| W13 | **Compliance** | POPIA features, security hardened |
| W14 | **Go-Live** | Production deployed, UAT signed off |
