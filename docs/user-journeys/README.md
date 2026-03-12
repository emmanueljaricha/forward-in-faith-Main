# Braeside CMS — E2E Test Suite

52 LLM-driven UI test prompts organized into 12 test suites. Each prompt is a self-contained instruction for an LLM to generate a Playwright/Dusk E2E test.

## Test Suites

| Suite | Folder | Journeys | Count |
|---|---|---|---|
| 01 | `01-auth/` | Login, lockout, password flows | 6 |
| 02 | `02-members/` | Member CRUD, search, import | 6 |
| 03 | `03-tithes/` | Tithe recording, browsing, receipts | 3 |
| 04 | `04-pledges/` | Pledge lifecycle, payments, overpay | 5 |
| 05 | `05-offerings/` | Offering record and browse | 2 |
| 06 | `06-cell-groups/` | Group CRUD, members, activities | 5 |
| 07 | `07-sms-announcements/` | Bulk SMS, history, templates | 3 |
| 08 | `08-dashboard/` | KPIs, charts, quick actions | 2 |
| 09 | `09-reports/` | 5 report types | 5 |
| 10 | `10-sunday-services/` | Record, edit lock, duplicate | 3 |
| 11 | `11-audit-log/` | View and export | 2 |
| 12 | `12-popia-security/` | DSAR, erasure, consents, headers, scoping, purge, migration | 10 |
| | | **Total** | **52** |

## Conventions

- **Base URL**: `http://127.0.0.1:8000`
- **Test Admin**: `admin` / `Password1!`
- **Framework**: Playwright (TypeScript) or Laravel Dusk
- Each prompt file is named `TC-XX-short-description.md`
