# Sprint 8 — UAT, Polish & Deployment (10 Stories)

SDS Part 4 §3, §4 | Final sprint.

**Pre-requisites:** Sprints 0-7 complete. All 27 features implemented.

---

## S8.1 — End-to-End Test Suite

### Task
Create comprehensive E2E test suite using Laravel Dusk or Playwright.

### Instructions
1. Install Laravel Dusk: `composer require laravel/dusk --dev && php artisan dusk:install`.
2. Create test scenarios:
   - **Login flow**: visit /login → enter credentials → redirected to dashboard → see KPI cards.
   - **Member lifecycle**: login → add member → verify in list → view profile → edit → soft delete → restore.
   - **Tithe flow**: login → record tithe → verify receipt number → download PDF receipt.
   - **Pledge lifecycle**: create pledge → make 2 payments → verify "Honoured" status.
   - **Cell group flow**: create group → assign 3 members → record activity → verify in report.
   - **SMS announcement**: compose message → preview count → send → verify history.
   - **DSAR flow**: request data export → poll status → download ZIP.
   - **Admin flow**: create user → assign role → login as new user → verify restricted access.
3. Use `TestDataSeeder` for consistent test data.
4. Screenshots on failure (Dusk built-in).

### Acceptance Criteria
- [ ] All 8 E2E scenarios pass
- [ ] Tests run in CI pipeline
- [ ] Screenshots captured on failure
- [ ] Total test run < 5 minutes

---

## S8.2 — Performance Testing

### Task
Verify system handles expected load.

### Instructions
1. Create `database/seeders/PerformanceDataSeeder.php`:
   - 5,000 members, 20,000 tithes, 2,000 pledges, 50 cell groups
2. Test scenarios (use Pest + timing assertions or Artillery):
   - GET `/api/v1/members?search=john` → response < 500ms
   - GET `/api/v1/dashboard/stats` → response < 300ms
   - POST `/api/v1/tithes` (10 concurrent) → all succeed, unique receipts
   - POST `/api/v1/announcements` (500 recipients) → job completes < 3 min
3. Identify slow queries: enable MySQL slow query log, optimize with EXPLAIN.
4. Add missing indexes if needed.

### Acceptance Criteria
- [ ] API responses < 500ms for paginated queries
- [ ] Dashboard stats < 300ms (cached)
- [ ] No duplicate receipts under concurrency
- [ ] No N+1 query issues (eager loading verified)

---

## S8.3 — Data Migration Script

### Task
Create artisan command to migrate data from legacy `zaoga` database.

### Instructions
1. Create `app/Console/Commands/MigrateLegacyData.php`.
2. Connect to legacy MySQL database (separate DB credentials in .env: `LEGACY_DB_*`).
3. Migration mapping:
   - `people_info` → `people_info` (map column names, normalize phone to E.164, normalize email to lowercase)
   - `tithing` → `tithing`
   - `pledges` → `pledges`
   - `freewill_offering` → `freewill_offering`
   - `cell_groups` → `cell_groups`
   - `cell_group_activities` → `cell_group_activities`
   - `administrators` → `administrators` (password migration in S8.4)
   - `sunday_services` → `sunday_services`
   - Geographic tables: `tb_country`, `tb_province`, `tb_district`, `tb_region`, `tb_assembly`
   - `security_audit` → `audit_logs` (map fields, set old_values/new_values to null)
4. Flags: `--dry-run` (show counts, don't write), `--only=members,tithes` (selective).
5. Skip invalid records: log to `storage/logs/migration_errors.csv` with row data and error.
6. Idempotent: check if record exists (by legacy ID or email) before inserting.
7. Progress bar: show progress for large tables.

### Acceptance Criteria
- [ ] All legacy data mapped to new schema
- [ ] Phone numbers normalized to +27 format
- [ ] Invalid records logged, not inserted
- [ ] Dry-run mode works (no writes)
- [ ] Can re-run without duplicates
- [ ] Error report CSV generated

---

## S8.4 — Legacy Password Migration

### Task
Migrate passwords from plaintext to bcrypt.

### Instructions
1. In migration script or separate command: `app/Console/Commands/MigratePasswords.php`.
2. Read each administrator's plaintext password from legacy DB.
3. Hash with `Hash::make()` (bcrypt cost=12).
4. Update `administrators.password` in new DB.
5. Verify: test login with original credentials on new system.
6. Log: "Migrated X passwords".
7. **CRITICAL**: After migration, verify old system no longer has plaintext passwords accessible. Warn admin to disable legacy system access.

### Acceptance Criteria
- [ ] All passwords hashed with bcrypt
- [ ] Users can login with original credentials
- [ ] No plaintext passwords remain in new DB
- [ ] Migration logged

---

## S8.5 — Production Environment Setup

### Task
Configure and deploy to production server.

### Instructions
1. Server requirements: PHP 8.2+, MySQL 8, Redis, Composer, Node 18+, Nginx/Apache.
2. Create `config/braeside.php` for app-specific config.
3. Create `.env.production` per SDS Part 4 §1.3:
   - APP_ENV=production, APP_DEBUG=false
   - HTTPS settings, secure cookies
   - Production DB credentials (non-root user)
   - SMS_PROVIDER=clickatell with real API keys
   - QUEUE_CONNECTION=redis
4. Setup queue worker: `php artisan queue:work redis --tries=3 --timeout=30` (as systemd service).
5. Setup scheduler: cron `* * * * * cd /path && php artisan schedule:run >> /dev/null 2>&1`.
6. Setup Nginx config: proxy pass to PHP-FPM, serve React via Vite build.
7. Run: `php artisan config:cache && php artisan route:cache && php artisan view:cache`.

### Acceptance Criteria
- [ ] Production server accessible via HTTPS
- [ ] Queue worker running as service (auto-restart)
- [ ] Scheduler running (purge job, pledge reminders)
- [ ] Config/route/view caches active

---

## S8.6 — Monitoring Setup

### Task
Configure error monitoring and alerting.

### Instructions
1. Install Sentry: `composer require sentry/sentry-laravel` → configure DSN in .env.
2. Configure Sentry to capture: 5xx errors, unhandled exceptions, queue failures.
3. Queue monitoring: `php artisan queue:monitor redis:default --max=100` — alert if jobs pile up.
4. SMS delivery monitoring: scheduled job checks `announcement_sms_log` delivery rate. Alert if < 95%.
5. Health check endpoint: GET `/api/v1/health` → checks DB, Redis, SMS provider.

### Acceptance Criteria
- [ ] Sentry captures errors in production
- [ ] Queue depth monitored
- [ ] SMS delivery rate tracked
- [ ] Health check endpoint returns system status

---

## S8.7 — Backup Strategy

### Task
Implement automated backup.

### Instructions
1. Install `spatie/laravel-backup`.
2. Configure: daily at 02:30 AM (after purge job at 02:00).
3. Backup: MySQL dump + `storage/app/receipts/` + `storage/app/dsar/`.
4. Retain: 30 daily backups.
5. Notify admin on backup failure (email).
6. Document restore procedure in README.

### Acceptance Criteria
- [ ] Daily backup runs automatically
- [ ] Backup includes DB + uploads
- [ ] 30-day retention
- [ ] Restore procedure documented and tested

---

## S8.8 — User Acceptance Testing (UAT)

### Task
Create UAT test plan and support client testing.

### Instructions
1. Create `docs/UAT-TEST-PLAN.md` with test cases covering all 27 features:
   - Each feature: test description, steps, expected result, pass/fail column
   - Section per module: Members, Finance, Cell Groups, SMS, Reports, Admin, POPIA
2. Deploy to staging environment (same config as production, separate DB with test data).
3. Provide client access: create test admin and test user accounts.
4. Support: be available for questions during UAT week.
5. Document all feedback in bug tracker.

### Acceptance Criteria
- [ ] UAT document covers all features
- [ ] Staging deployed with test data
- [ ] Test accounts created
- [ ] All critical bugs from UAT fixed before go-live

---

## S8.9 — Bug Fixes from UAT

### Task
Fix bugs found during UAT.

### Instructions
1. Triage bugs by severity: Critical (blocks go-live), High (workaround exists), Medium (cosmetic).
2. Fix all Critical bugs immediately.
3. Fix High bugs before go-live.
4. Medium bugs → backlog (post-launch sprint).
5. Regression test after each fix.

### Acceptance Criteria
- [ ] All Critical bugs fixed and verified
- [ ] All High bugs fixed and verified
- [ ] Regression tests pass after fixes
- [ ] Client re-tests and signs off

---

## S8.10 — Documentation

### Task
Create developer and operations documentation.

### Instructions
1. **README.md**: project overview, tech stack, setup instructions, architecture diagram link.
2. **docs/API.md**: link to SDS Part 3 + Postman collection export.
3. **docs/DEPLOYMENT.md**: production deployment steps, env vars, server config.
4. **docs/RUNBOOK.md**: common operations: restart queue, run migration, restore backup, check logs, clear cache.
5. Generate Postman collection from routes: `php artisan route:list --json` + format.

### Acceptance Criteria
- [ ] README sufficient for new developer onboarding
- [ ] Deployment guide covers full production setup
- [ ] Runbook covers common operations
- [ ] Postman collection importable and working
