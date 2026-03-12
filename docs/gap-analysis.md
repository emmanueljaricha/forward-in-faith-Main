# SDS vs Implementation — Gap Analysis Report

**Generated:** 2026-03-11 | **SDS Version:** 2.0 | **Auditor:** Automated cross-reference

---

## 1. Feature Compliance Matrix

| Feature ID | Feature Name | Module | Priority | Backend API | Frontend UI | Route | Test Coverage | Tests UI? | Overall |
|:---:|---|---|:---:|:---:|:---:|:---:|---|:---:|:---:|
| F1.1 | View Member List | Members | P1 | ✅ `MemberController::index` | ✅ `MemberList.jsx` | ✅ `/members` | TC-12 | ❌ API | 🟡 Partial |
| F1.2 | Add New Member | Members | P1 | ✅ `MemberController::store` | ✅ `MemberForm.jsx` | ✅ `/members/new` | TC-07 | ✅ UI | 🟡 Partial |
| F1.3 | Edit Member | Members | P1 | ✅ `MemberController::update` | ✅ `MemberForm.jsx` | ✅ `/members/:id/edit` | TC-08 | ❌ API | 🟡 Partial |
| F1.4 | Soft Delete Member | Members | P1 | ✅ `MemberController::destroy/restore` | ⚠️ No UI button | ✅ `/members/:id` | TC-10 | ❌ API | 🟡 Partial |
| F1.5 | View Member Profile | Members | P1 | ✅ `MemberController::show` | ✅ `MemberProfile.jsx` | ✅ `/members/:id` | TC-09 | ✅ UI | 🟡 Partial |
| F1.6 | Import Members (Bulk) | Members | P2 | ❌ No route `/members/import` | ❌ No page | ❌ | TC-11 | ❌ API (expects 405) | 🔴 Not Started |
| F1.7 | New Believer Onboarding | Members | P1 | ❌ No workflow/queue job | ❌ No page | ❌ | — | — | 🔴 Not Started |
| F2.1 | Record Tithe | Finance | P1 | ✅ `TitheController::store` | ✅ `TitheForm.jsx` | ✅ `/tithes/new` | TC-13,14,15 | ❌ API | 🟡 Partial |
| F2.2 | Record Freewill Offering | Finance | P1 | ✅ `OfferingController::store` | ❌ Placeholder page | ❌ `/offerings` (placeholder) | TC-21,22 | ❌ API | 🟡 Partial |
| F2.3 | Create Pledge | Finance | P1 | ✅ `PledgeController::store` | ❌ No PledgeForm | ❌ `/pledges/new` missing | TC-16,20 | ❌ API | 🟡 Partial |
| F2.4 | Honour Pledge | Finance | P1 | ✅ `PledgeController::recordPayment` | ❌ No payment UI | ❌ | TC-17,18,19 | ❌ API | 🟡 Partial |
| F3.1 | Manage Cell Groups | Cell Groups | P1 | ✅ `CellGroupController` CRUD | ✅ `CellGroupList.jsx` | ✅ `/cell-groups` | TC-23 | ❌ API | 🟡 Partial |
| F3.2 | Assign Members | Cell Groups | P1 | ✅ `assignMembers/removeMember` | ❌ No UI for assignment | ❌ | TC-24,25 | ❌ API | 🟡 Partial |
| F3.3 | Record Activity | Cell Groups | P2 | ✅ `storeActivity/activities` | ❌ No activity form/view | ❌ | TC-26,27 | ❌ API | 🟡 Partial |
| F4.1 | Send SMS Announcement | SMS | P1 | ✅ `AnnouncementController::store` | ✅ `AnnouncementSend.jsx` | ✅ `/announcements` | TC-28 | ❌ API | 🟡 Partial |
| F4.2 | View SMS History | SMS | P2 | ✅ `AnnouncementController::index/show` | ⚠️ No history page | ❌ | TC-29,30 | ❌ API | 🟡 Partial |
| F5.1 | User Management | Admin | P1 | ✅ `UserController` CRUD | ✅ `UserList.jsx` | ✅ `/admin/users` | TC-06 | ❌ API | 🟡 Partial |
| F5.2 | Audit Log Viewer | Admin | P2 | ✅ `ReportController::auditLog` | ✅ `AuditLog.jsx` | ✅ `/admin/audit-log` | TC-41,42 | ❌ API | 🟡 Partial |
| F5.3 | Dashboard | Admin | P1 | ✅ `DashboardController` (3 routes) | ✅ `Dashboard.jsx` | ✅ `/dashboard` | TC-31,32 | ✅ UI (partial) | 🟡 Partial |
| F5.4 | DSAR Export | Admin | P1 | ❌ No route `/members/{id}/data-export` | ❌ No page | ❌ | TC-43 | ❌ API (expects 405) | 🔴 Not Started |
| F5.5 | Right to Erasure | Admin | P1 | ❌ No route `/members/{id}/right-to-erasure` | ❌ No page | ❌ | TC-44 | ❌ API (expects 405) | 🔴 Not Started |
| F6.1 | Member Report | Reports | P2 | ✅ `ReportController::memberReport` | ✅ `ReportSelector.jsx` | ✅ `/reports/*` | TC-33 | ❌ API | 🟡 Partial |
| F6.2 | Tithe Report | Reports | P2 | ✅ `ReportController::titheReport` | ✅ shares `ReportSelector.jsx` | ✅ | TC-34 | ❌ API | 🟡 Partial |
| F6.3 | Offering Report | Reports | P2 | ✅ `ReportController::offeringReport` | ✅ shares `ReportSelector.jsx` | ✅ | TC-35 | ❌ API | 🟡 Partial |
| F6.4 | Cell Group Report | Reports | P2 | ⚠️ `cellGroupReport` (500 bug) | ✅ shares `ReportSelector.jsx` | ✅ | TC-36 | ❌ API (accepts 500) | 🟡 Partial |
| F6.5 | Sunday Services Report | Reports | P2 | ✅ `sundayServiceReport` | ✅ shares `ReportSelector.jsx` | ✅ | TC-37 | ❌ API | 🟡 Partial |
| F7.1 | Record Sunday Service | Services | P2 | ✅ `SundayServiceController` (3 routes) | ❌ No page | ❌ | TC-38,39,40 | ❌ API | 🟡 Partial |

### Status Summary

| Status | Count |
|---|---|
| 🟢 Complete | **0** |
| 🟡 Partial | **23** |
| 🔴 Not Started | **4** (F1.6, F1.7, F5.4, F5.5) |

---

## 2A. Missing UI Pages

| # | Feature | Route Needed | Form Fields (from SDS) | API Endpoint |
|---|---|---|---|---|
| 1 | **PledgeForm** (F2.3) | `/pledges/new` | member (autocomplete), amount_pledged, date, date_to_honour_pledge, pledge_towards | `POST /pledges` |
| 2 | **OfferingForm** (F2.2) | `/offerings/new` | date, amount_received | `POST /offerings` |
| 3 | **OfferingList** (F2.2) | `/offerings` | Replace current placeholder | `GET /offerings` |
| 4 | **SundayServiceForm** (F7.1) | `/sunday-services/new` | date, speaker, topic, summary, attendance, new_believers, visitors, tithes, freewill_offering | `POST /sunday-services` |
| 5 | **SundayServiceList** (F7.1) | `/sunday-services` | List view with pagination | `GET /sunday-services` |
| 6 | **CellGroupDetail** (F3.1/3.2/3.3) | `/cell-groups/:id` | Group info, member list, activity list, assign/remove members | `GET /cell-groups/{id}`, `POST .../members`, `POST .../activities` |
| 7 | **AnnouncementHistory** (F4.2) | `/announcements/history` | List with delivery status | `GET /announcements` |
| 8 | **MemberImport** (F1.6) | `/members/import` | File upload, column mapping, validation preview | `POST /members/import` (missing) |

---

## 2B. API-Only Tests Requiring UI Conversion

| TC | Current Method | UI Page Required |
|---|---|---|
| TC-03 | `helpers.rawPost` (login API) | LoginPage — fill form 5 times |
| TC-04 | `helpers.rawPost` + `helpers.api.put` | LoginPage + password change UI (missing) |
| TC-05 | `helpers.rawPost` (forgot-password API) | Forgot password page (missing) |
| TC-06 | `helpers.apiPost/Patch` (user API) | UserList.jsx — add/disable/enable via UI |
| TC-08 | `helpers.apiPut` | MemberForm.jsx — edit via UI |
| TC-10 | `helpers.apiDelete/apiPost` | MemberList.jsx — delete/restore via UI buttons |
| TC-11 | `helpers.apiPost` | MemberImport page (missing) |
| TC-12 | `helpers.apiGet` | MemberList.jsx — type in search, filter dropdowns |
| TC-13 | `helpers.apiPost` | TitheForm.jsx — fill form via UI |
| TC-14 | `helpers.apiGet` | TitheList.jsx — browse/filter via UI |
| TC-15 | `helpers.createTithe` | TitheForm.jsx — record 2 tithes, compare receipts |
| TC-16 | `helpers.apiPost` | PledgeForm (missing) — fill form via UI |
| TC-17 | `helpers.apiPost` | Pledge payment UI (missing) |
| TC-18 | `helpers.apiPost` | Pledge payment UI (missing) |
| TC-19 | `helpers.apiPost` | Pledge payment UI (missing) |
| TC-20 | `helpers.apiGet` | PledgeList.jsx — browse/filter via UI |
| TC-21 | `helpers.apiPost` | OfferingForm (missing) — fill form |
| TC-22 | `helpers.apiGet` | OfferingList (missing) — browse |
| TC-23 | `helpers.apiPost` | CellGroupList.jsx — create group via UI |
| TC-24 | `helpers.apiPost` | CellGroupDetail (missing) — assign UI |
| TC-25 | `helpers.apiDelete` | CellGroupDetail (missing) — remove UI |
| TC-26 | `helpers.apiPost` | CellGroupDetail (missing) — record activity |
| TC-27 | `helpers.apiGet` | CellGroupDetail (missing) — view detail |
| TC-28 | `helpers.apiPost` | AnnouncementSend.jsx — fill form |
| TC-29 | `helpers.apiGet` | AnnouncementHistory (missing) — browse |
| TC-30 | `helpers.apiGet/Put` | SMS template management UI (missing) |
| TC-33–37 | `helpers.apiGet` | ReportSelector.jsx — select report, apply filters |
| TC-38 | `helpers.apiPost` | SundayServiceForm (missing) |
| TC-39 | `helpers.apiPut` | SundayServiceForm (missing) — edit |
| TC-40 | `helpers.apiPost` | SundayServiceForm (missing) — duplicate check |
| TC-41 | `helpers.apiGet` | AuditLog.jsx — browse via UI |
| TC-42 | `helpers.apiGet` | AuditLog.jsx — export button |
| TC-43 | `helpers.apiGet` | DSAR export button on MemberProfile (missing) |
| TC-44 | `helpers.apiDelete` | Erasure button on MemberProfile (missing) |
| TC-45 | `helpers.apiGet/Post` | Consent management on MemberProfile (missing) |
| TC-46 | `helpers.apiPost` | AnnouncementSend.jsx — consent filtering |
| TC-47 | Only checks checkbox exists | MemberForm.jsx — consent checkbox (exists) |
| TC-48 | `helpers.api` (checks headers) | Any page — verify security headers |
| TC-49 | `helpers.apiGet` | MemberList.jsx — scoped data check |
| TC-50 | `helpers.rawPost` (hammers login) | LoginPage — rapid submissions |
| TC-51 | `helpers.apiGet` | Admin purge settings page (missing) |
| TC-52 | `helpers.apiGet` | Legacy migration verification |

**Total: 47 of 53 tests are API-only** (89%)

---

## 2C. SDS Acceptance Criteria Not Covered by Any Test

| Feature | AC # | Description | Status |
|---|---|---|---|
| F1.1 | AC-2 | Pagination: 10/20/50/100 per page selector | ❌ Not tested |
| F1.1 | AC-3 | Column sorting (click header) | ❌ Not tested |
| F1.1 | AC-4 | Filter by membership_type, status_level, cell_group, church_title, assembly | ❌ Not tested |
| F1.1 | AC-9 | Export to Excel | ❌ Not tested |
| F1.1 | AC-10 | Export to PDF | ❌ Not tested |
| F1.1 | AC-11 | "Add Member" button visibility by permission | ❌ Not tested |
| F1.2 | AC-2 | At least one of email/cell required | ❌ Not tested |
| F1.2 | AC-4 | Cell validation: SA E.164 format | ❌ Not tested |
| F1.2 | AC-5 | DOB: not future, age ≥ 16 | ❌ Not tested |
| F1.2 | AC-7 | Duplicate detection (name+surname+dob) | ❌ Not tested |
| F1.2 | AC-8 | Audit log entry on save | ❌ Not tested |
| F1.2 | AC-9 | New Believer welcome SMS/email workflow | ❌ Not tested |
| F1.2 | AC-10 | Success toast message | ❌ Not tested |
| F1.3 | AC-4 | Optimistic locking (concurrent edit) | ❌ Not tested |
| F1.3 | AC-5 | Audit log records only changed fields | ❌ Not tested |
| F1.4 | AC-1 | Confirmation dialog | ❌ Not tested |
| F1.4 | AC-6 | 90-day scheduled hard delete | ❌ Not tested |
| F1.5 | AC-2 | Tabs: Personal / Financial / Cell Group / Activity | ❌ Not tested |
| F1.5 | AC-7 | Print PDF profile card | ❌ Not tested |
| F2.1 | AC-2 | Receipt number format `RCPT-{ASSEMBLY_CODE}-{YYYY}-{MM}-{NNNNN}` | ❌ Not tested (format) |
| F2.1 | AC-5 | SMS + email + PDF receipt workflow | ❌ Not tested |
| F2.3 | AC-4 | SMS notification to member on pledge | ❌ Not tested |
| F2.4 | AC-5 | SMS receipt on payment | ❌ Not tested |
| F3.1 | AC-3 | Edit group via UI | ❌ Not tested |
| F3.1 | AC-4 | Delete group with member reassignment prompt | ❌ Not tested |
| F4.1 | AC-2 | Preview recipient count before sending | ❌ Not tested |
| F4.1 | AC-6 | Track total_sent, total_failed | ❌ Not tested |
| F5.1 | AC-2 | Password validation (min 8, 1 upper, 1 digit, 1 symbol) | ❌ Not tested |
| F5.2 | AC-6 | Export to CSV/PDF | ❌ Not tested |
| F5.3 | AC-2 | Member growth chart | ❌ Not tested (UI) |
| F5.3 | AC-4 | Recent Activity feed (last 10 audit entries) | ❌ Not tested |

**70+ acceptance criteria have no test assertions.**

---

## 2D. Features With No Test Coverage

| Feature | Name | Priority |
|---|---|---|
| **F1.7** | New Believer Onboarding Workflow | **P1** |

---

## 2E. Deviation Log

| # | Area | SDS Says | Implementation Does | Classification |
|---|---|---|---|---|
| 1 | Auth lockout | Lock after 3 failed attempts (API spec) vs 5 (SDS Part 1 mentions 5 in F5.1) | Test TC-03 uses 5 attempts | ⚠️ Spec inconsistency |
| 2 | Member import | `POST /members/import` (API spec #15) | Route does not exist. TC-11 expects 405. | ❌ Missing feature |
| 3 | DSAR export | `GET /members/{id}/data-export` (API spec #75) | Route does not exist. TC-43 expects 405. | ❌ Missing feature |
| 4 | Right to erasure | `DELETE /members/{id}/right-to-erasure` (API spec #76) | Route does not exist. TC-44 expects 405. | ❌ Missing feature |
| 5 | Consent management | 3 endpoints for consent (API spec #77-79) | Routes do not exist. TC-45 expects 405. | ❌ Missing feature |
| 6 | Cell group report | `GET /reports/cell-groups` | Returns 500. TC-36 accepts 500 as "known bug". | 🐛 SUT bug |
| 7 | Member profile | Tabs: Personal/Financial/Cell Group/Activity (F1.5 AC-2) | `MemberProfile.jsx` — flat display, no tabs | ⚠️ Simplified |
| 8 | Offering page | Full CRUD list page (F2.2) | `PlaceholderPage` saying "future sprint" | ❌ Missing feature |
| 9 | Sunday services | Full CRUD with 7-day edit lock (F7.1) | API exists but no frontend page | ❌ Missing UI |
| 10 | Member export | `GET /members/export` (API spec #16) | Route does not exist | ❌ Missing feature |
| 11 | Financial summary | `GET /members/{id}/financial-summary` (API spec #17) | Route does not exist | ❌ Missing feature |
| 12 | Tithe receipt PDF | `GET /tithes/{id}/receipt` (API spec #21) | Route does not exist | ❌ Missing feature |
| 13 | 2FA verification | `POST /auth/2fa/verify` (API spec #8) | Route does not exist | ❌ Missing feature |
| 14 | Async jobs | `GET /jobs/{id}/status` (API spec #80) | Route does not exist | ❌ Missing feature |
| 15 | SMS webhook | `POST /webhooks/sms/delivery-report` (API spec #81) | Route does not exist | ❌ Missing feature |
| 16 | Cell group areas | `GET/POST /cell-group-areas` (API spec #39-40) | Routes do not exist | ❌ Missing feature |
| 17 | Audit log export | `GET /audit-log/export` (API spec #52) | Route does not exist | ❌ Missing feature |
| 18 | User detail | `GET /users/{id}` (API spec #47) | Route does not exist | ❌ Missing feature |
| 19 | Offering detail | `GET /offerings/{id}` (API spec #24) | Route does not exist | ❌ Missing feature |
| 20 | PATCH enable user | `PATCH /users/{id}/enable` (API spec) | Route exists ✅ but not in spec | ✅ Extra feature |
| 21 | Report format | `?format=pdf|xlsx` query param for all reports | Not implemented (JSON only) | ❌ Missing feature |

---

## 2F. Priority Action Items

### 🔴 Critical — P1 Features Not Started (blocks MVP)

| # | Feature | Work Required |
|---|---|---|
| 1 | **F1.7** New Believer Onboarding | Implement queue jobs, SMS/email templates, scheduled follow-ups. No API route, no tests. |
| 2 | **F5.4** DSAR Export | Implement `GET /members/{id}/data-export` route, controller, ZIP generation, background job. |
| 3 | **F5.5** Right to Erasure | Implement `DELETE /members/{id}/right-to-erasure` route, anonymization logic, admin re-auth. |

### 🟠 High — P1 Features Partially Done (missing UI or key AC)

| # | Feature | Work Required |
|---|---|---|
| 4 | **F2.2** Record Offering | Build `OfferingForm.jsx` + `OfferingList.jsx`. Replace placeholder page. Wire routes. |
| 5 | **F2.3** Create Pledge | Build `PledgeForm.jsx`. Wire `/pledges/new` route. |
| 6 | **F2.4** Honour Pledge | Build pledge payment UI (modal or form). Wire to `POST /pledges/{id}/payments`. |
| 7 | **F3.2** Assign Members to Cell Groups | Build `CellGroupDetail.jsx` with member assignment UI. |
| 8 | **F1.1** View Member List | Add pagination selector, column sorting, export buttons, filter dropdowns. |
| 9 | **F1.2** Add Member | Add validation (email/cell required, SA format, age check, duplicate detect). |
| 10 | **F1.5** View Member Profile | Add tabbed layout (Personal/Financial/Cell Group/Activity). |
| 11 | **All 47 tests** | Convert from API-only to browser UI tests. |

### 🟡 Medium — P2 Features Not Started

| # | Feature | Work Required |
|---|---|---|
| 12 | **F1.6** Member Import | Build API route + controller + import page + validation preview. |
| 13 | **F4.2** SMS History | Build announcement history page with delivery stats. |

### 🟢 Low — P2 Features Partially Done

| # | Feature | Work Required |
|---|---|---|
| 14 | **F7.1** Sunday Service | Build frontend pages (list + form). API exists. |
| 15 | **F3.3** Cell Group Activity | Build activity recording form within cell group detail. |
| 16 | **F5.2** Audit Log | Add CSV/PDF export. |
| 17 | **F6.4** Cell Group Report | Fix 500 server error bug. |
| 18 | **All reports** | Add `?format=pdf|xlsx` support. |

---

## Missing API Routes Summary

**SDS specifies 85 endpoints. Currently implemented: ~60. Missing: ~25.**

| Missing Route | SDS Reference | Priority |
|---|---|---|
| `POST /members/import` | API #15 | P2 |
| `GET /members/export` | API #16 | P1 |
| `GET /members/{id}/financial-summary` | API #17 | P1 |
| `GET /tithes/{id}/receipt` | API #21 | P1 |
| `GET /offerings/{id}` | API #24 | P1 |
| `GET /cell-group-areas` | API #39 | P1 |
| `POST /cell-group-areas` | API #40 | P1 |
| `GET /users/{id}` | API #47 | P1 |
| `GET /audit-log/export` | API #52 | P2 |
| `GET /members/{id}/data-export` | API #75 | P1 |
| `DELETE /members/{id}/right-to-erasure` | API #76 | P1 |
| `GET /members/{id}/consents` | API #77 | P1 |
| `POST /members/{id}/consents` | API #78 | P1 |
| `DELETE /members/{id}/consents/{type}` | API #79 | P1 |
| `GET /jobs/{id}/status` | API #80 | P1 |
| `POST /webhooks/sms/delivery-report` | API #81 | P2 |
| `POST /auth/2fa/verify` | API #8 | P1 |
| Report format params (`?format=pdf\|xlsx`) | API spec | P2 |
