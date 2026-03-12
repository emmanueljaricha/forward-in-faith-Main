# Cross-Reference Prompt: SDS Features vs Current Implementation

> **Purpose:** Use this prompt with an LLM to audit the current Braeside codebase against the original SDS specification. The output will be a gap analysis showing what's built, what's missing, and what's incomplete — so developers can prioritize remaining work.

---

## The Prompt

```
You are a senior QA engineer performing a gap analysis on the Braeside Church Management System. Your task is to cross-reference the original System Design Specification (SDS) against the current implementation to produce a detailed compliance matrix.

## Inputs

You have access to three sources of truth:

### 1. SDS Feature Specifications (the "what should exist")
Read the file: docs/02-sds/BRAESIDE-SDS-PART1-FEATURES.md
This contains 27 features (F1.1–F7.1) across 7 modules, each with detailed acceptance criteria and business rules.

### 2. User Journey Test Cases (the "how it should be tested")
Read the file: docs/user-journeys/index.md
This lists 52 user journeys (TC-01–TC-52) organized into 12 test suites. Each TC has a prompt file in its subdirectory.

### 3. Current Implementation (the "what actually exists")
Examine the codebase:
- Frontend pages: resources/js/pages/**/*.jsx
- Frontend components: resources/js/components/**/*.jsx
- Frontend routing: resources/js/app.jsx
- Backend API controllers: app/Http/Controllers/Api/V1/*.php
- Backend routes: routes/api.php
- Database migrations/schema: docs/02-sds/BRAESIDE-SDS-PART2-SQL-DDL.md
- API specification: docs/02-sds/BRAESIDE-SDS-PART3-API-SPEC.md
- E2E tests: tests/e2e/suites/*.spec.ts
- Test fixtures: tests/e2e/fixtures.ts

## Instructions

For EACH of the 27 SDS features, produce a row in a compliance matrix with these columns:

| Column | Description |
|--------|-------------|
| **Feature ID** | F1.1, F1.2, etc. |
| **Feature Name** | From SDS |
| **Module** | Members, Finance, Cell Groups, etc. |
| **Priority** | P1 or P2 from SDS |
| **Backend API** | ✅ Implemented / ⚠️ Partial / ❌ Missing — cite the controller and route |
| **Frontend UI** | ✅ Implemented / ⚠️ Partial / ❌ Missing — cite the JSX page/component |
| **Route Exists** | ✅ / ❌ — check app.jsx for the React Router route |
| **Test Coverage** | List the TC-XX test case IDs that map to this feature |
| **Tests Are UI-Based** | ✅ (browser clicks/fills) or ❌ (API-only via helpers.apiPost) |
| **Acceptance Criteria Met** | For each AC in the SDS, mark ✅/⚠️/❌ with a brief note |
| **Overall Status** | 🟢 Complete / 🟡 Partial / 🔴 Not Started |
| **Gap Notes** | Specific missing items, bugs, or deviations from SDS |

## Additional Analysis Required

After the feature matrix, produce these supplementary sections:

### A. Missing UI Pages
List every SDS feature that requires a frontend page but does not have a corresponding JSX file or React Router route. For each, specify:
- What route is needed (e.g., `/pledges/new`)
- What form fields are required (from SDS acceptance criteria)
- What API endpoint it should call

### B. API-Only Tests Requiring UI Conversion
List every TC-XX that currently uses `helpers.apiPost()` / `helpers.apiGet()` instead of browser interactions (`page.click()`, `page.fill()`, `page.locator()`). For each, explain what UI page must exist before the test can be converted.

### C. SDS Acceptance Criteria Not Covered by Any Test
Cross-reference each acceptance criterion from each SDS feature against the 52 test cases. List any AC that has NO corresponding test assertion.

### D. Features With No Test Coverage At All
List any SDS features that have zero TC-XX test cases mapped to them.

### E. Deviation Log
List any places where the implementation deviates from the SDS specification. For each deviation, note:
- What the SDS says
- What the implementation does
- Whether this is a bug, a deliberate simplification, or a missing feature

### F. Priority Action Items
Based on the analysis, produce a prioritized list of work items:
1. **Critical (P1 features not started)** — these block MVP
2. **High (P1 features partially done)** — missing UI or AC gaps
3. **Medium (P2 features not started)** — plan for next sprint
4. **Low (P2 features partially done)** — polish items

## Output Format

Use markdown tables throughout. Be specific — cite file names, line numbers, controller method names, and route paths. Do not be vague. If something is missing, say exactly what is missing. If something is partially done, say exactly which parts are done and which are not.

## Important Rules

1. Do NOT assume something works just because a test passes — the test might be API-only while the SDS requires a UI form.
2. Do NOT skip acceptance criteria — check EVERY numbered AC item in the SDS.
3. Do flag any test that "fixes itself" to pass (e.g., accepting a 405 or 500 as valid when the SDS implies the feature should work).
4. Do flag any controller that has DB column mismatches or hardcoded values.
5. Cross-reference the SQL DDL (Part 2) to verify column names match what controllers use.
```

---

## Quick Reference: Feature-to-Test Mapping

| SDS Feature | Related Test Cases |
|---|---|
| F1.1 View Member List | TC-12 |
| F1.2 Add New Member | TC-07 |
| F1.3 Edit Member | TC-08 |
| F1.4 Soft Delete Member | TC-10 |
| F1.5 View Member Profile | TC-09 |
| F1.6 Import Members (Bulk) | TC-11 |
| F1.7 New Believer Onboarding | *(no TC)* |
| F2.1 Record Tithe | TC-13, TC-14, TC-15 |
| F2.2 Record Freewill Offering | TC-21, TC-22 |
| F2.3 Create Pledge | TC-16, TC-20 |
| F2.4 Honour Pledge | TC-17, TC-18, TC-19 |
| F3.1 Manage Cell Groups | TC-23 |
| F3.2 Assign Members | TC-24, TC-25 |
| F3.3 Record Activity | TC-26, TC-27 |
| F4.1 Send SMS Announcement | TC-28 |
| F4.2 View SMS History | TC-29, TC-30 |
| F5.1 User Management | TC-06 |
| F5.2 Audit Log Viewer | TC-41, TC-42 |
| F5.3 Dashboard | TC-31, TC-32 |
| F5.4 DSAR Export | TC-43 |
| F5.5 Right to Erasure | TC-44 |
| *(POPIA extras)* | TC-45, TC-46, TC-47, TC-48, TC-49, TC-50, TC-51, TC-52 |
| F6.1 Member Report | TC-33 |
| F6.2 Tithe Report | TC-34 |
| F6.3 Offering Report | TC-35 |
| F6.4 Cell Group Activity Report | TC-36 |
| F6.5 Sunday Services Report | TC-37 |
| F7.1 Record Sunday Service | TC-38, TC-39, TC-40 |
