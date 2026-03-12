# BRAESIDE REWRITE — SPRINT PLAN (Part A: Sprints 1–4)
## Development House Sprint Backlog

**Project:** Braeside Church Management System Rewrite  
**Tech Stack:** Laravel 11 + React 18 + TailwindCSS 3 + MySQL 8  
**Sprint Duration:** 2 weeks each | **Team:** 2 Backend, 1 Frontend, 1 QA  
**Velocity Estimate:** ~40 story points per sprint

---

# SPRINT 0 — PROJECT BOOTSTRAP (3 days)

**Objective:** Establish project foundation so developers can start coding Sprint 1 immediately.

| # | Story | Points | Assignee |
|---|-------|--------|----------|
| S0.1 | Scaffold Laravel 11 project with Vite + React 18 | 2 | BE |
| S0.2 | Configure TailwindCSS 3, design tokens, base layout | 2 | FE |
| S0.3 | Setup MySQL 8 schema + run all migrations from SDS Part 2 | 3 | BE |
| S0.4 | Setup CI pipeline (GitHub Actions: lint, test, build) | 2 | BE |
| S0.5 | Create .env.example, .env.testing, docker-compose.yml | 1 | BE |
| S0.6 | Seed reference data (titles, nationalities, payment modes, etc.) | 2 | BE |
| S0.7 | Setup ESLint, Prettier, PHPStan, Pest | 1 | BE |

### S0.1 — Scaffold Laravel Project
**AC:**
1. `laravel new braeside` with PHP 8.2+, Vite, React preset
2. Folder structure matches SDS Part 4 §1.1
3. `npm run dev` serves React app at localhost:5173
4. `php artisan serve` serves API at localhost:8000
5. CORS configured to allow frontend origin

### S0.3 — Database Schema
**AC:**
1. All 59+ tables from SDS Part 2 created via Laravel migrations
2. Foreign keys, indexes, CHECK constraints applied
3. `php artisan migrate:fresh --seed` runs without errors
4. Reference data seeded (titles, nationalities, languages, payment modes, pledge statuses, church titles, departments, membership types, SMS providers)
5. Geographic hierarchy seeded (1 country, 2 provinces, 3 districts, 4 regions, 5 assemblies)

---

# SPRINT 1 — AUTHENTICATION & USER MANAGEMENT (Weeks 1–2)

**Objective:** Users can login, manage passwords, and admins can create/manage system users with role-based access control.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S1.1 | User Login | 5 | P1 | F5.1, API #1 |
| S1.2 | User Logout & Token Refresh | 3 | P1 | API #2-3 |
| S1.3 | Change Own Password | 3 | P1 | API #6 |
| S1.4 | Forgot/Reset Password | 5 | P1 | API #4-5 |
| S1.5 | Get Current User Profile | 2 | P1 | API #7 |
| S1.6 | Admin: List Users | 3 | P1 | F5.1, API #45 |
| S1.7 | Admin: Create User | 5 | P1 | F5.1, API #46 |
| S1.8 | Admin: Edit User | 3 | P1 | API #48 |
| S1.9 | Admin: Disable User | 2 | P1 | API #49 |
| S1.10 | Admin: Force Password Reset | 2 | P1 | API #50 |
| S1.11 | RBAC Middleware & Gates | 5 | P1 | Part 4 §2.2 |
| S1.12 | Login Page (React) | 3 | P1 | — |
| S1.13 | User Management Page (React) | 5 | P1 | — |
| **Total** | | **46** | | |

### S1.1 — User Login
**As a** user, **I want to** login with username and password **so that** I can access the system.

**Acceptance Criteria:**
1. POST `/api/v1/auth/login` accepts `{ username, password }`
2. Returns JWT token with claims: `{ sub, name, role, assembly_id, iat, exp }`
3. Token expires after 60 minutes (configurable via `JWT_TTL`)
4. Invalid credentials → 401 with `{ message: "Invalid credentials" }`
5. Disabled account → 403 with `{ message: "Account disabled" }`
6. 5 failed attempts within 15 min → 423 Account Locked
7. Audit log entry created for both success and failure
8. Password verified against bcrypt hash (cost=12)

### S1.7 — Admin: Create User
**As an** Admin, **I want to** create a new system user **so that** they can access the application.

**Acceptance Criteria:**
1. POST `/api/v1/users` with: firstname, surname, username, password, email, access_level, assembly_id
2. Password validated: min 8 chars, 1 uppercase, 1 digit, 1 symbol
3. Password stored as bcrypt hash (cost=12) — NEVER plaintext
4. Username must be unique (case-insensitive)
5. Access level must be 'Admin' or 'User'
6. Assembly assignment required for 'User' role
7. Returns 201 with created user (password excluded from response)
8. Only Admin role can access this endpoint (403 otherwise)
9. Audit log: `user_created`

### S1.11 — RBAC Middleware & Gates
**As a** developer, **I want** role-based access control middleware **so that** endpoints are protected by role.

**Acceptance Criteria:**
1. `AssemblyScope` middleware auto-filters queries by user's `assembly_id` for non-Admin users
2. `CheckPermission` middleware checks `zaoga_ugrights` bitmask for table-level access
3. Gates defined: `manage-members`, `manage-users`, `view-audit`, `send-sms`
4. Unauthorized access returns 403 with `{ error_code: "ASSEMBLY_ACCESS_DENIED" }`
5. All API routes wrapped in `auth:api` middleware
6. Rate limiting applied: auth=10/min, write=60/min, read=120/min

### S1.12 — Login Page (React)
**AC:**
1. Clean login form: username, password, "Sign In" button
2. Error messages shown inline (invalid credentials, account locked)
3. On success: store token in localStorage, redirect to Dashboard
4. Loading state on submit button
5. Responsive design (mobile + desktop)

**Sprint 1 Definition of Done:**
- [ ] All 8 auth API endpoints functional
- [ ] User CRUD (admin) working end-to-end
- [ ] RBAC middleware blocking unauthorized access
- [ ] Login + User Management UI complete
- [ ] ≥80% test coverage on auth service
- [ ] CI pipeline green

---

# SPRINT 2 — MEMBER MANAGEMENT (Weeks 3–4)

**Objective:** Admins can fully manage church members — list, add, edit, delete, view profiles, with full validation and audit trailing.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S2.1 | List Members (paginated, filtered, searchable) | 5 | P1 | F1.1, API #9 |
| S2.2 | Add New Member | 8 | P1 | F1.2, API #10 |
| S2.3 | Edit Member | 5 | P1 | F1.3, API #12 |
| S2.4 | Soft Delete Member | 3 | P1 | F1.4, API #13 |
| S2.5 | Restore Soft-Deleted Member | 2 | P1 | API #14 |
| S2.6 | View Member Profile | 5 | P1 | F1.5, API #11 |
| S2.7 | Geographic Hierarchy Lookups (cascading) | 5 | P1 | API #69-73 |
| S2.8 | All Reference Lookups API | 3 | P1 | API #61-68,74 |
| S2.9 | Audit Log Service | 5 | P1 | Part 4 §1.2 |
| S2.10 | Member List Page (React) | 5 | P1 | — |
| S2.11 | Member Form Page (React) | 8 | P1 | — |
| S2.12 | Member Profile Page (React) | 5 | P1 | — |
| **Total** | | **59** | | |

### S2.1 — List Members
**As a** Church Admin, **I want to** view a paginated list of members **so that** I can manage membership records.

**Acceptance Criteria:**
1. GET `/api/v1/members` returns paginated list (default 20 per page)
2. Search: `?search=john` searches name, surname, email, cell (case-insensitive, partial match)
3. Filters: `membership_type`, `status_level`, `church_title`, `assembly_id`, `cell_group_id`
4. Sort: `?sort=surname&order=asc` (any column)
5. Data auto-filtered by user's assembly (User role); Admin sees all
6. Soft-deleted members hidden by default; `?include_deleted=true` (Admin only) shows them
7. Response includes `meta: { current_page, per_page, total, last_page }`
8. Export endpoint: GET `/api/v1/members/export?format=xlsx` (max 500 rows)

### S2.2 — Add New Member
**As a** Church Admin, **I want to** register a new member **so that** their details are tracked.

**Acceptance Criteria:**
1. POST `/api/v1/members` with all fields per SDS Part 1 F1.2 validation table
2. Name/surname: required, 1-100 chars, alpha+spaces, Title Case normalized
3. Email: optional, RFC 5322, unique among active members, lowercase normalized
4. Cell: optional, SA mobile regex `/^(\+27|0)[6-8][0-9]{8}$/`, normalized to +27
5. At least one of email or cell required (400 otherwise)
6. DOB: required, not future, age ≥16
7. Gender: required, enum(M, F, Other)
8. Membership type, assembly_id: required, must exist in DB
9. Duplicate warning: if name+surname+dob match existing → include `warning` in response
10. Previously soft-deleted member with same email → 409 with `existing_member_id` for restore option
11. If membership_type='New Believer' → dispatch `NewBelieverWelcomeJob`
12. Audit log: `member_created` with all field values
13. Returns 201 with full member object

### S2.7 — Geographic Hierarchy Lookups
**As a** form user, **I want** cascading dropdowns for Country→Province→District→Region→Assembly.

**Acceptance Criteria:**
1. GET `/api/v1/lookups/countries` → all countries
2. GET `/api/v1/lookups/provinces?country_id=1` → filtered provinces
3. GET `/api/v1/lookups/districts?province_id=1` → filtered districts
4. GET `/api/v1/lookups/regions?district_id=1` → filtered regions
5. GET `/api/v1/lookups/assemblies?region_id=1` → filtered assemblies
6. Each returns `[{ id, name }]` array
7. Missing parent param → 422 validation error
8. React `CascadingDropdown` component auto-loads next level on selection

**Sprint 2 DoD:**
- [ ] Full member CRUD working end-to-end (API + UI)
- [ ] All 14 lookup endpoints returning data
- [ ] Cascading dropdowns functional in member form
- [ ] Audit logging on all member operations
- [ ] ≥80% test coverage on MemberService
- [ ] Member list with search, filter, sort, pagination

---

# SPRINT 3 — FINANCIAL MANAGEMENT: TITHES (Weeks 5–6)

**Objective:** Record tithes with auto-generated receipts, send SMS + email confirmations, and generate PDF receipts.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S3.1 | Record Tithe | 8 | P1 | F2.1, API #19 |
| S3.2 | List Tithes (paginated) | 3 | P1 | API #18 |
| S3.3 | View Tithe Detail | 2 | P1 | API #20 |
| S3.4 | Download PDF Receipt | 5 | P1 | API #21 |
| S3.5 | SMS Service (Clickatell + BulkSMS) | 8 | P1 | Part 4 SMS Interface |
| S3.6 | Email Service (SMTP branded template) | 5 | P1 | — |
| S3.7 | Receipt Number Generation (atomic sequence) | 3 | P1 | F2.1 |
| S3.8 | Tithe Receipt Background Job | 5 | P1 | SendTitheReceipt job |
| S3.9 | SMS Templates CRUD | 3 | P1 | API #82-85 |
| S3.10 | Tithe Form Page (React) | 5 | P1 | — |
| S3.11 | Tithe List Page (React) | 3 | P1 | — |
| **Total** | | **50** | | |

### S3.1 — Record Tithe
**As a** Church Admin, **I want to** record a tithe and auto-send a receipt **so that** the member has proof of payment.

**Acceptance Criteria:**
1. POST `/api/v1/tithes` with: member_id, amount, date_paid, payment_mode
2. Member must exist, be active, and belong to user's assembly
3. Amount > 0 AND ≤ 999,999.99 (two decimal places)
4. Date not future, not > 1 year ago
5. Receipt number auto-generated: `RCPT-{ASSEMBLY_CODE}-{YYYY}-{MM}-{NNNNN}`
6. Receipt number atomic (no collision under concurrent requests)
7. `receipted_by` auto-set to current user's fullname
8. On success → dispatch `SendTitheReceipt` job (async)
9. Response 201: `{ tithe_id, receipt, member_name, amount, sms_queued, email_queued }`
10. Audit log: `tithe_recorded`

### S3.5 — SMS Service
**As a** developer, **I want** an SMS provider abstraction with fallback **so that** SMS delivery is reliable.

**Acceptance Criteria:**
1. `SmsProviderInterface` with `send(phone, message): SmsResult`
2. `ClickatellProvider` implementation using Clickatell REST API
3. `BulkSmsProvider` implementation using BulkSMS API
4. `SmsService` tries primary provider; on failure, tries fallback
5. Config-driven: `SMS_PROVIDER=clickatell`, `SMS_FALLBACK=bulksms` in .env
6. In testing: `SMS_PROVIDER=log` → logs messages instead of sending
7. Timeout: 10s per request, 3 retries with exponential backoff (60s, 300s, 600s)
8. Returns `SmsResult { success, messageId, error }`

### S3.8 — Tithe Receipt Background Job
**AC:**
1. Job receives Tithe + Member models
2. Step 1: Load SMS template from `sms_templates` (name='tithe_receipt')
3. Step 2: Parse placeholders `{{name}}`, `{{amount}}`, `{{date}}`, `{{receipt}}`
4. Step 3: Send SMS via SmsService (skip if member has no cell or sms consent revoked)
5. Step 4: Send branded HTML email (skip if member has no email)
6. Step 5: Generate PDF receipt, store in `storage/app/receipts/`
7. Step 6: Update tithe record: `sms_sent`, `email_sent`, `receipt_pdf`
8. On failure: retry 3x with backoff; on final failure, log error, do NOT rollback tithe
9. `$tries = 3`, `$backoff = [60, 300, 600]`, `$timeout = 30`

**Sprint 3 DoD:**
- [ ] Tithe recording end-to-end (API + queue + SMS + email + PDF)
- [ ] SMS integration tested with real Clickatell sandbox
- [ ] PDF receipt generated and downloadable
- [ ] SMS templates editable via admin API
- [ ] Receipt numbers unique under concurrent load (test with 10 simultaneous requests)

---

# SPRINT 4 — PLEDGES, OFFERINGS & CELL GROUPS (Weeks 7–8)

**Objective:** Complete all remaining financial features (pledges, offerings) and cell group management.

| # | Story | Points | Priority | Ref |
|---|-------|--------|----------|-----|
| S4.1 | Create Pledge | 5 | P1 | F2.3, API #26 |
| S4.2 | List Pledges | 3 | P1 | API #25 |
| S4.3 | View Pledge Detail | 2 | P1 | API #27 |
| S4.4 | Record Pledge Payment (Honour) | 5 | P1 | F2.4, API #28 |
| S4.5 | List Pledge Payments | 2 | P1 | API #29 |
| S4.6 | Record Freewill Offering | 3 | P1 | F2.2, API #23 |
| S4.7 | List Offerings | 2 | P1 | API #22 |
| S4.8 | Manage Cell Groups (CRUD) | 5 | P1 | F3.1, API #30-34 |
| S4.9 | Assign Members to Cell Groups | 3 | P1 | F3.2, API #35-36 |
| S4.10 | Record Cell Group Activity | 3 | P2 | F3.3, API #37-38 |
| S4.11 | Cell Group Areas CRUD | 2 | P1 | API #39-40 |
| S4.12 | Pledge Pages (React) | 5 | P1 | — |
| S4.13 | Cell Group Pages (React) | 5 | P1 | — |
| **Total** | | **45** | | |

### S4.1 — Create Pledge
**As a** Church Admin, **I want to** record a pledge commitment **so that** I can track fulfillment.

**Acceptance Criteria:**
1. POST `/api/v1/pledges` with: member_id, amount_pledged, date, date_to_honour_pledge, pledge_towards
2. Amount must be > 0
3. `balance_due` = `amount_pledged`, `payments_to_date` = 0, `pledge_status` = 'Open'
4. SMS sent: "You have pledged ZAR {amount} towards {pledge_towards}. Due: {date}"
5. Member must exist, active, in user's assembly
6. Audit log: `pledge_created`

### S4.4 — Record Pledge Payment
**As a** Church Admin, **I want to** record a payment against a pledge **so that** the balance is updated.

**Acceptance Criteria:**
1. POST `/api/v1/pledges/{id}/payments` with: amount_paid, date
2. `amount_paid` must be > 0 AND ≤ `pledge.balance_due`
3. On save: `payments_to_date += amount_paid`, `balance_due -= amount_paid`
4. If `balance_due == 0` → auto-set `pledge_status = 'Honoured'`
5. Receipt number auto-generated
6. SMS receipt sent to member
7. Audit log: `pledge_payment`
8. Returns updated pledge with new balance

### S4.8 — Manage Cell Groups
**As a** Church Admin, **I want to** create and manage cell groups **so that** members are organized into small groups.

**Acceptance Criteria:**
1. GET `/api/v1/cell-groups` — paginated list with: group_name, leader, area, member_count
2. POST `/api/v1/cell-groups` — create with: group_name (unique per assembly), leader member_id, area_id
3. PUT `/api/v1/cell-groups/{id}` — update any field
4. DELETE `/api/v1/cell-groups/{id}` — soft delete (prompt to reassign members first)
5. GET `/api/v1/cell-groups/{id}` — detail with member list
6. Cell group hierarchy: Area → Cell Group (area_id FK)
7. Admin can create groups across assemblies; User only in own assembly
8. Data filtered by assembly scope middleware

**Sprint 4 DoD:**
- [ ] Pledge lifecycle working (create → pay → honour)
- [ ] Offerings recording working
- [ ] Cell group CRUD + member assignment working
- [ ] Cell group activities recordable
- [ ] All financial calculations verified (balance_due accuracy)
- [ ] UI pages for pledges and cell groups complete
