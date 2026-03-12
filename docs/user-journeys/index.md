# Braeside CMS — User Journey Test Prompts

> **52 LLM-driven prompts** covering every end-to-end user journey in the Braeside Church Management System. Each prompt is a self-contained instruction for an AI/LLM to generate a Playwright E2E test case.

---

## How to Use

1. Pick a prompt file (e.g., `TC-01-login-success.md`)
2. Feed the prompt content to an LLM (Claude, GPT, etc.)
3. The LLM generates a complete Playwright test (TypeScript)
4. Place the test in `braeside/tests/e2e/` and run with `npx playwright test`

---

## Test Suites

### 01 — Authentication & User Management (6 tests)
| ID | Journey | File |
|---|---|---|
| TC-01 | Login Success | [TC-01](01-auth/TC-01-login-success.md) |
| TC-02 | Login Failure (Invalid Credentials) | [TC-02](01-auth/TC-02-login-failure.md) |
| TC-03 | Account Lockout (5 Attempts) | [TC-03](01-auth/TC-03-account-lockout.md) |
| TC-04 | Password Change | [TC-04](01-auth/TC-04-password-change.md) |
| TC-05 | Password Reset (Forgot Password) | [TC-05](01-auth/TC-05-password-reset.md) |
| TC-06 | User Management (Create/Disable/Enable) | [TC-06](01-auth/TC-06-user-management.md) |

### 02 — Member Management (6 tests)
| ID | Journey | File |
|---|---|---|
| TC-07 | Add Member | [TC-07](02-members/TC-07-add-member.md) |
| TC-08 | Edit Member | [TC-08](02-members/TC-08-edit-member.md) |
| TC-09 | View Member Profile | [TC-09](02-members/TC-09-view-member-profile.md) |
| TC-10 | Soft Delete & Restore | [TC-10](02-members/TC-10-soft-delete-restore.md) |
| TC-11 | Bulk Member Import | [TC-11](02-members/TC-11-bulk-import.md) |
| TC-12 | Member Search & Filter | [TC-12](02-members/TC-12-member-search.md) |

### 03 — Tithes (3 tests)
| ID | Journey | File |
|---|---|---|
| TC-13 | Record Tithe | [TC-13](03-tithes/TC-13-record-tithe.md) |
| TC-14 | Browse Tithes | [TC-14](03-tithes/TC-14-browse-tithes.md) |
| TC-15 | Tithe Receipt | [TC-15](03-tithes/TC-15-tithe-receipt.md) |

### 04 — Pledges (5 tests)
| ID | Journey | File |
|---|---|---|
| TC-16 | Create Pledge | [TC-16](04-pledges/TC-16-create-pledge.md) |
| TC-17 | Make Pledge Payment | [TC-17](04-pledges/TC-17-pledge-payment.md) |
| TC-18 | Honour Pledge (Full Payment) | [TC-18](04-pledges/TC-18-honour-pledge.md) |
| TC-19 | Overpayment Blocked | [TC-19](04-pledges/TC-19-overpayment-blocked.md) |
| TC-20 | Browse Pledges | [TC-20](04-pledges/TC-20-browse-pledges.md) |

### 05 — Offerings (2 tests)
| ID | Journey | File |
|---|---|---|
| TC-21 | Record Offering | [TC-21](05-offerings/TC-21-record-offering.md) |
| TC-22 | Browse Offerings | [TC-22](05-offerings/TC-22-browse-offerings.md) |

### 06 — Cell Groups (5 tests)
| ID | Journey | File |
|---|---|---|
| TC-23 | Create Cell Group | [TC-23](06-cell-groups/TC-23-create-cell-group.md) |
| TC-24 | Assign Members | [TC-24](06-cell-groups/TC-24-assign-members.md) |
| TC-25 | Remove Member | [TC-25](06-cell-groups/TC-25-remove-member.md) |
| TC-26 | Record Activity | [TC-26](06-cell-groups/TC-26-record-activity.md) |
| TC-27 | View Group Detail | [TC-27](06-cell-groups/TC-27-view-group-detail.md) |

### 07 — SMS & Announcements (3 tests)
| ID | Journey | File |
|---|---|---|
| TC-28 | Send Bulk SMS | [TC-28](07-sms-announcements/TC-28-send-bulk-sms.md) |
| TC-29 | Announcement History & Delivery | [TC-29](07-sms-announcements/TC-29-announcement-history.md) |
| TC-30 | SMS Template Management | [TC-30](07-sms-announcements/TC-30-sms-templates.md) |

### 08 — Dashboard (2 tests)
| ID | Journey | File |
|---|---|---|
| TC-31 | Dashboard KPIs & Charts | [TC-31](08-dashboard/TC-31-dashboard-kpis.md) |
| TC-32 | Quick Actions | [TC-32](08-dashboard/TC-32-quick-actions.md) |

### 09 — Reports (5 tests)
| ID | Journey | File |
|---|---|---|
| TC-33 | Member Report | [TC-33](09-reports/TC-33-member-report.md) |
| TC-34 | Tithe Report | [TC-34](09-reports/TC-34-tithe-report.md) |
| TC-35 | Offering Report | [TC-35](09-reports/TC-35-offering-report.md) |
| TC-36 | Cell Group Report | [TC-36](09-reports/TC-36-cellgroup-report.md) |
| TC-37 | Sunday Service Report | [TC-37](09-reports/TC-37-sunday-service-report.md) |

### 10 — Sunday Services (3 tests)
| ID | Journey | File |
|---|---|---|
| TC-38 | Record Sunday Service | [TC-38](10-sunday-services/TC-38-record-service.md) |
| TC-39 | Edit Service (7-Day Lock) | [TC-39](10-sunday-services/TC-39-edit-service-lock.md) |
| TC-40 | Duplicate Date (409 Conflict) | [TC-40](10-sunday-services/TC-40-duplicate-date.md) |

### 11 — Audit Log (2 tests)
| ID | Journey | File |
|---|---|---|
| TC-41 | View Audit Log | [TC-41](11-audit-log/TC-41-view-audit-log.md) |
| TC-42 | Export Audit CSV | [TC-42](11-audit-log/TC-42-export-audit-csv.md) |

### 12 — POPIA & Security (10 tests)
| ID | Journey | File |
|---|---|---|
| TC-43 | DSAR Export | [TC-43](12-popia-security/TC-43-dsar-export.md) |
| TC-44 | Right to Erasure | [TC-44](12-popia-security/TC-44-right-to-erasure.md) |
| TC-45 | Consent Management | [TC-45](12-popia-security/TC-45-consent-management.md) |
| TC-46 | Consent-Aware Sending | [TC-46](12-popia-security/TC-46-consent-aware-sending.md) |
| TC-47 | Privacy Notice on Registration | [TC-47](12-popia-security/TC-47-privacy-notice.md) |
| TC-48 | Security Headers | [TC-48](12-popia-security/TC-48-security-headers.md) |
| TC-49 | Assembly Scoping | [TC-49](12-popia-security/TC-49-assembly-scoping.md) |
| TC-50 | Rate Limiting | [TC-50](12-popia-security/TC-50-rate-limiting.md) |
| TC-51 | 90-Day Purge | [TC-51](12-popia-security/TC-51-ninety-day-purge.md) |
| TC-52 | Legacy Data Migration | [TC-52](12-popia-security/TC-52-legacy-migration.md) |

---

## Coverage Summary

| Area | Journeys |
|---|---|
| Authentication & Users | 6 |
| Member Management | 6 |
| Tithes | 3 |
| Pledges | 5 |
| Offerings | 2 |
| Cell Groups | 5 |
| SMS & Announcements | 3 |
| Dashboard | 2 |
| Reports | 5 |
| Sunday Services | 3 |
| Audit Log | 2 |
| POPIA & Security | 10 |
| **Total** | **52** |
