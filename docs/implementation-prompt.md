# Implementation Prompt: Close All SDS Gaps

> **Purpose:** Feed this prompt to an LLM to implement all missing features, UI pages, API routes, and convert all tests to browser-based UI E2E tests — closing every gap identified in `docs/gap-analysis.md`.

---

## The Prompt

```
You are a senior full-stack developer working on the Braeside Church Management System (Laravel 12 + React 18 + TailwindCSS + MySQL). Your task is to close EVERY gap identified in the gap analysis so that all 27 SDS features are fully implemented.

## Context Files (Read These First)

1. `docs/gap-analysis.md` — The gap analysis report showing all missing items
2. `docs/02-sds/BRAESIDE-SDS-PART1-FEATURES.md` — 27 features with acceptance criteria
3. `docs/02-sds/BRAESIDE-SDS-PART2-SQL-DDL.md` — Database schema (column names, types, constraints)
4. `docs/02-sds/BRAESIDE-SDS-PART3-API-SPEC.md` — 85 API endpoints specification
5. `docs/02-sds/BRAESIDE-SDS-PART4-ARCHITECTURE.md` — Architecture patterns and conventions
6. `routes/api.php` — Current API routes
7. `resources/js/app.jsx` — Current React routes
8. `tests/e2e/suites/*.spec.ts` — Current E2E tests
9. `tests/e2e/fixtures.ts` — Test helpers

## Existing Patterns (Follow These Exactly)

Before writing code, study these existing files to match coding style, naming conventions, and patterns:

- **Controller pattern:** `app/Http/Controllers/Api/V1/MemberController.php` (use as template)
- **Model pattern:** `app/Models/PeopleInfo.php` (use as template)
- **React page pattern:** `resources/js/pages/Finance/TitheForm.jsx` (use as form template)
- **React list pattern:** `resources/js/pages/Finance/TitheList.jsx` (use as list template)
- **React profile pattern:** `resources/js/pages/Members/MemberProfile.jsx` (use as detail template)
- **API client:** `resources/js/lib/api.js` (Axios instance)
- **E2E test pattern:** `tests/e2e/suites/01-auth.spec.ts` TC-01 (use as UI test template)
- **Test fixtures:** `tests/e2e/fixtures.ts` (helpers like loginViaUI, createMember)

## Work Items (Execute in This Order)

### Phase 1: Missing API Routes (~25 endpoints)

Add these routes to `routes/api.php` and implement the controller methods. For each, follow the SDS Part 3 API spec exactly for request/response format, validation, and error codes.

#### 1A. POPIA Compliance (3 new routes + controller)

Create `app/Http/Controllers/Api/V1/PopiaController.php`:

| Route | Method | Controller Method | SDS Ref |
|---|---|---|---|
| `members/{id}/data-export` | GET | `dataExport` | API #75, F5.4 |
| `members/{id}/right-to-erasure` | DELETE | `rightToErasure` | API #76, F5.5 |
| `members/{id}/consents` | GET | `listConsents` | API #77 |
| `members/{id}/consents` | POST | `recordConsent` | API #78 |
| `members/{id}/consents/{type}` | DELETE | `revokeConsent` | API #79 |

**DSAR Export (F5.4):**
- Generate ZIP containing: member data (JSON), all tithes, all pledges, cell group history, audit entries, consent records
- Queue as background job. Return 202 with job_id.
- Rate limit: 5 per admin per day
- Audit log: action = `dsar_export`

**Right to Erasure (F5.5):**
- Require admin password re-authentication in request body
- Auto-generate DSAR archive before anonymizing
- Anonymize: name→"ERASED", email→null, cell→null, address→null, dob→null
- Keep financial amounts (regulatory requirement)
- Remove from cell group memberships
- Revoke all consents
- Audit log: action = `right_to_erasure`

**Consent Management:**
- Create `consents` table migration if not exists: member_id, consent_type (enum: sms, email, data_processing), granted (bool), granted_at, revoked_at, ip_address
- Record consent with timestamp and IP
- Revoke sets revoked_at

#### 1B. Member Endpoints

| Route | Controller Method | SDS Ref |
|---|---|---|
| `POST /members/import` | `MemberController::import` | API #15, F1.6 |
| `GET /members/export` | `MemberController::export` | API #16 |
| `GET /members/{id}/financial-summary` | `MemberController::financialSummary` | API #17 |

**Import (F1.6):**
- Accept `.xlsx` or `.csv` (max 5MB, max 1000 rows)
- Validate each row against F1.2 rules
- Queue as background job
- Return 202 with job_id

**Export:**
- Accept current filter params
- Return Excel/PDF depending on `?format=xlsx|pdf`
- Max 500 rows per export

#### 1C. Finance Endpoints

| Route | Controller Method | SDS Ref |
|---|---|---|
| `GET /tithes/{id}/receipt` | `TitheController::receipt` | API #21 |
| `GET /offerings/{id}` | `OfferingController::show` | API #24 |

#### 1D. Administration Endpoints

| Route | Controller Method | SDS Ref |
|---|---|---|
| `GET /users/{id}` | `UserController::show` | API #47 |
| `GET /audit-log/export` | `ReportController::auditLogExport` | API #52 |

#### 1E. Infrastructure Endpoints

| Route | Controller Method | SDS Ref |
|---|---|---|
| `POST /auth/2fa/verify` | `AuthController::verify2fa` | API #8 |
| `GET /jobs/{id}/status` | New `JobStatusController::show` | API #80 |
| `POST /webhooks/sms/delivery-report` | New `WebhookController::smsDelivery` | API #81 |
| `GET /cell-group-areas` | `CellGroupController::areas` | API #39 |
| `POST /cell-group-areas` | `CellGroupController::storeArea` | API #40 |

#### 1F. Report Format Support

Update ALL report endpoints (`ReportController`) to accept `?format=json|pdf|xlsx`:
- `json` (default): return paginated JSON
- `pdf`: generate PDF with Laravel DomPDF, return file download
- `xlsx`: generate Excel with Laravel Excel, return file download

#### 1G. Fix Bugs

- Fix `ReportController::cellGroupReport` — currently returns 500

---

### Phase 2: New Believer Onboarding Workflow (F1.7)

This is a **P1 feature with zero implementation**.

1. Create `app/Jobs/NewBelieverWelcomeJob.php`:
   - Triggered when member registered with `membership_type = 'New Believer'`
   - Sends immediate welcome SMS + email
   
2. Create `app/Jobs/NewBelieverFollowUpJob.php`:
   - Day 1: Welcome SMS
   - Day 3: Getting started email
   - Day 7: Cell group invitation (SMS + email)
   - Day 14: Check-in SMS
   - Day 30: Follow-up + survey email

3. Create SMS/email templates in `sms_templates` seeder

4. Wire into `MemberController::store` — dispatch job when membership_type = 'New Believer'

5. Handle cancellation: if member's `sms_consent` is revoked, cancel pending jobs

---

### Phase 3: Missing UI Pages (8 pages)

Build each page following existing patterns. Every form must have:
- Loading state, error display, success toast
- Form validation matching SDS rules
- Proper routing in `app.jsx`

#### 3A. PledgeForm.jsx (`/pledges/new`)

```
Fields: member (autocomplete), amount_pledged (currency), date, date_to_honour_pledge (date), pledge_towards (dropdown)
API: POST /pledges
On success: toast + redirect to /pledges
```

#### 3B. OfferingForm.jsx (`/offerings/new`) + OfferingList.jsx (`/offerings`)

```
Form fields: date (default today), amount_received (currency)
API: POST /offerings
List: date, amount, assembly — paginated table with date filter
API: GET /offerings
```

#### 3C. SundayServiceForm.jsx (`/sunday-services/new`) + SundayServiceList.jsx (`/sunday-services`)

```
Form fields: date, speaker (autocomplete from /lookups/speakers), topic (max 300), summary (textarea max 2000), new_believers (int), visitors (int), attendance (int), tithes (currency), freewill_offering (currency)
API: POST /sunday-services
List: date, speaker, topic, attendance — sortable/paginated
API: GET /sunday-services
Edit: allowed within 7 days of service date; show locked state after
```

#### 3D. CellGroupDetail.jsx (`/cell-groups/:id`)

```
Sections:
1. Group info (name, leader, area) — editable
2. Members tab: list of assigned members + "Add Members" button (multi-select picker) + remove button per member
3. Activities tab: list of recorded activities + "Record Activity" form (date, theme, summary, attendance, new_believers, visitors, offering)
APIs: GET /cell-groups/{id}, POST .../members, DELETE .../members/{memberId}, GET/POST .../activities
```

#### 3E. AnnouncementHistory.jsx (`/announcements/history`)

```
List: date, message preview, sent_by, recipients, success_count, failure_count
Click row: show full message + per-recipient delivery status
Filter: date range, sent_by
API: GET /announcements, GET /announcements/{id}
```

#### 3F. MemberImport.jsx (`/members/import`)

```
Steps: 1. Upload file → 2. Column mapping → 3. Validation preview → 4. Import progress
API: POST /members/import
```

#### 3G. Update app.jsx Routes

Add ALL new routes:
```jsx
<Route path="/pledges/new" element={<AppLayout><PledgeForm /></AppLayout>} />
<Route path="/offerings" element={<AppLayout><OfferingList /></AppLayout>} />
<Route path="/offerings/new" element={<AppLayout><OfferingForm /></AppLayout>} />
<Route path="/sunday-services" element={<AppLayout><SundayServiceList /></AppLayout>} />
<Route path="/sunday-services/new" element={<AppLayout><SundayServiceForm /></AppLayout>} />
<Route path="/cell-groups/:id" element={<AppLayout><CellGroupDetail /></AppLayout>} />
<Route path="/announcements/history" element={<AppLayout><AnnouncementHistory /></AppLayout>} />
<Route path="/members/import" element={<AppLayout><MemberImport /></AppLayout>} />
```

Also update Sidebar.jsx to add nav links for: Sunday Services, Offerings (replace placeholder).

---

### Phase 4: Enhance Existing Pages

#### 4A. MemberList.jsx — Add missing AC from F1.1
- Pagination selector (10/20/50/100)
- Column header sort (click to toggle ASC/DESC)
- Filter dropdowns: membership_type, status_level, church_title, cell_group, assembly
- "Show Deleted" toggle (admin only)
- Export to Excel button
- Export to PDF button
- "Add Member" button visibility check

#### 4B. MemberForm.jsx — Add missing validation from F1.2
- Email/cell: at least one required
- Cell: SA E.164 format validation
- DOB: not future, age ≥ 16
- Duplicate detection warning (name+surname+dob)
- Consent checkbox (POPIA) with privacy notice
- Success toast on save

#### 4C. MemberProfile.jsx — Add tabs from F1.5
- Tab 1: Personal Info (current flat display)
- Tab 2: Financial History (tithes + offerings + pledges with totals), calls GET /members/{id}/financial-summary
- Tab 3: Cell Group (current assignment + history)
- Tab 4: Activity Log (audit trail for this member)
- "DSAR Export" button (Admin only) → calls GET /members/{id}/data-export
- "Erase Data" button (Admin only, 2-step confirm) → calls DELETE /members/{id}/right-to-erasure
- "Print" button → generates PDF profile

#### 4D. AuditLog.jsx — Add export from F5.2
- "Export CSV" button → calls GET /audit-log/export?format=csv
- "Export PDF" button → calls GET /audit-log/export?format=pdf

#### 4E. Dashboard.jsx — Add missing widgets from F5.3
- Recent Activity feed (last 10 audit entries)
- New Believers This Month widget (for F1.7 onboarding tracking)

---

### Phase 5: Convert ALL 53 Tests to Browser UI E2E

This is the biggest task. Convert EVERY test from API-only (`helpers.apiPost`, `helpers.apiGet`) to browser-based UI interactions (`page.goto`, `page.fill`, `page.click`, `page.locator`).

**Rules:**
1. Every test MUST start with `await helpers.loginViaUI()` (already exists in fixtures)
2. Every test MUST navigate to the real UI page
3. Every test MUST fill forms using `page.fill()` and submit with `page.click()`
4. Every test MUST assert results by reading the UI (toasts, table rows, redirects), NOT by calling APIs
5. If a UI page doesn't exist yet (from Phase 3), it must be built first
6. Keep the same TC-XX numbering and test descriptions
7. Keep detailed `process.stdout.write` debugging logs

**Example conversion — TC-13 (Record Tithe):**

BEFORE (API-only):
```typescript
test('TC-13: should record a tithe', async ({ helpers }) => {
    const member = await helpers.createMember();
    const res = await helpers.apiPost('/tithes', { member_id: id, amount: 500 });
    expect(res.status).toBe(201);
});
```

AFTER (UI-based):
```typescript
test('TC-13: should record a tithe via UI', async ({ page, helpers }) => {
    // Pre-condition: create a member via API (data setup is OK via API)
    const member = await helpers.createMember();
    const memberName = member?.member?.name || 'Test';

    // Navigate to tithe form
    await helpers.loginViaUI();
    await page.goto('/tithes/new');
    await page.waitForTimeout(2000);

    // Fill the form
    await page.fill('[name="amount"]', '500');
    await page.fill('[name="member_search"]', memberName);
    await page.locator('.autocomplete-option').first().click();
    await page.selectOption('[name="payment_mode"]', 'Cash');

    // Submit
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);

    // Assert success via UI
    await expect(page.locator('.toast-success, [role="alert"]')).toBeVisible({ timeout: 5000 });
    // Verify receipt number displayed
    await expect(page.locator('text=RCPT-')).toBeVisible({ timeout: 5000 });
});
```

**Important:** Data SETUP (creating prerequisite members, etc.) can still use API helpers. Only the FEATURE BEING TESTED must go through the UI.

Convert all 53 tests following this pattern. Group them by which UI page they exercise.

---

### Phase 6: Add Missing Test Cases

Create tests for acceptance criteria that currently have zero coverage:

| New TC | Feature | What to Test |
|---|---|---|
| TC-53 | F1.1 | Pagination selector changes per_page |
| TC-54 | F1.1 | Column header sort toggles order |
| TC-55 | F1.1 | Export to Excel downloads file |
| TC-56 | F1.2 | Email/cell validation (at least one required) |
| TC-57 | F1.2 | Age ≥ 16 validation |
| TC-58 | F1.2 | Duplicate detection warning |
| TC-59 | F1.2 | Success toast after save |
| TC-60 | F1.3 | Optimistic locking conflict |
| TC-61 | F1.5 | Financial history tab shows tithes |
| TC-62 | F1.7 | New believer triggers welcome SMS |
| TC-63 | F2.1 | Receipt format matches RCPT-{CODE}-{YYYY}-{MM}-{NNNNN} |
| TC-64 | F4.1 | Preview recipient count |
| TC-65 | F5.4 | DSAR export generates ZIP |
| TC-66 | F5.5 | Right to erasure anonymizes data |

## Verification

After ALL work is complete:
1. Run `npx playwright test` — ALL tests must pass
2. Run `php artisan test` — ALL unit tests must pass
3. Manually visit every page in the browser to verify rendering
4. Verify no "Braeside" text except in branding context
5. Verify no placeholder pages remain

## Rules

1. Do NOT change test assertions just to make them pass — if the SUT is wrong, fix the SUT
2. Do NOT skip features — implement ALL of them
3. Do NOT use placeholder content — every page must be fully functional
4. Follow existing code patterns exactly (controller structure, model naming, React component style)
5. Every new controller method must have audit logging
6. Every form must have client-side AND server-side validation matching SDS rules
7. Every new migration must be idempotent (check if table/column exists before creating)
```
