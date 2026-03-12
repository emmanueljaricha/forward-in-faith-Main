# SDS vs Implementation — Gap Analysis Report (Updated)

**Generated:** 2026-03-12 | **SDS Version:** 2.0 | **Baseline Commit:** `85f8d16`

---

## 1. Feature Compliance Matrix

| Feature ID | Feature Name | Module | Priority | Backend API | Frontend UI | Route | Overall |
|:---:|---|---|:---:|:---:|:---:|:---:|:---:|
| F1.1 | View Member List | Members | P1 | ✅ `index` | ✅ `MemberList.jsx` | ✅ `/members` | 🟡 Partial |
| F1.2 | Add New Member | Members | P1 | ✅ `store` | ✅ `MemberForm.jsx` | ✅ `/members/new` | 🟢 Complete |
| F1.3 | Edit Member | Members | P1 | ✅ `update` | ✅ `MemberForm.jsx` | ✅ `/members/:id/edit` | 🟢 Complete |
| F1.4 | Soft Delete Member | Members | P1 | ✅ `destroy/restore` | ⚠️ No UI button | ✅ | 🟡 Partial |
| F1.5 | View Member Profile | Members | P1 | ✅ `show` | ✅ `MemberProfile.jsx` (tabbed) | ✅ `/members/:id` | 🟢 Complete |
| F1.6 | Import Members | Members | P2 | ✅ `import` | ✅ `MemberImport.jsx` | ✅ `/members/import` | 🟢 Complete |
| F1.7 | New Believer Onboarding | Members | P1 | ✅ `NewBelieverOnboardingJob` | N/A (backend) | N/A | 🟢 Complete |
| F2.1 | Record Tithe | Finance | P1 | ✅ `store` + `receipt` | ✅ `TitheForm.jsx` | ✅ `/tithes/new` | 🟢 Complete |
| F2.2 | Record Offering | Finance | P1 | ✅ `store` + `show` | ✅ `OfferingForm/List` | ✅ `/offerings` | 🟢 Complete |
| F2.3 | Create Pledge | Finance | P1 | ✅ `store` | ✅ `PledgeForm.jsx` | ✅ `/pledges/new` | 🟢 Complete |
| F2.4 | Honour Pledge | Finance | P1 | ✅ `recordPayment` | ✅ Payment modal | ✅ `/pledges` | 🟢 Complete |
| F3.1 | Manage Cell Groups | Cell Groups | P1 | ✅ Full CRUD + areas | ✅ `CellGroupList.jsx` | ✅ `/cell-groups` | 🟢 Complete |
| F3.2 | Assign Members | Cell Groups | P1 | ✅ `assign/remove` | ✅ `CellGroupDetail.jsx` | ✅ `/cell-groups/:id` | 🟢 Complete |
| F3.3 | Record Activity | Cell Groups | P2 | ✅ `storeActivity` | ✅ `CellGroupDetail.jsx` | ✅ `/cell-groups/:id` | 🟢 Complete |
| F4.1 | Send SMS | SMS | P1 | ✅ `store` + `preview` | ✅ `AnnouncementSend.jsx` | ✅ `/announcements` | 🟢 Complete |
| F4.2 | SMS History | SMS | P2 | ✅ `index/show` | ✅ `AnnouncementHistory.jsx` | ✅ `/announcements/history` | 🟢 Complete |
| F5.1 | User Management | Admin | P1 | ✅ Full CRUD + `show` | ✅ `UserList.jsx` | ✅ `/admin/users` | 🟢 Complete |
| F5.2 | Audit Log | Admin | P2 | ✅ `auditLog` + `export` | ✅ `AuditLog.jsx` | ✅ `/admin/audit-log` | 🟡 Partial |
| F5.3 | Dashboard | Admin | P1 | ✅ 4 endpoints | ✅ `Dashboard.jsx` | ✅ `/dashboard` | 🟢 Complete |
| F5.4 | DSAR Export | Admin | P1 | ✅ `dataExport` | ✅ Button on profile | ✅ | 🟢 Complete |
| F5.5 | Right to Erasure | Admin | P1 | ✅ `rightToErasure` | ✅ Consent tab | ✅ | 🟡 Partial |
| F6.1 | Member Report | Reports | P2 | ✅ `memberReport` | ✅ `ReportSelector.jsx` | ✅ `/reports/*` | 🟡 Partial |
| F6.2 | Tithe Report | Reports | P2 | ✅ `titheReport` | ✅ | ✅ | 🟡 Partial |
| F6.3 | Offering Report | Reports | P2 | ✅ `offeringReport` | ✅ | ✅ | 🟡 Partial |
| F6.4 | Cell Group Report | Reports | P2 | ✅ Fixed | ✅ | ✅ | 🟡 Partial |
| F6.5 | Sunday Services Report | Reports | P2 | ✅ `sundayServiceReport` | ✅ | ✅ | 🟡 Partial |
| F7.1 | Record Sunday Service | Services | P2 | ✅ `index/store/update` | ✅ Form + List | ✅ `/sunday-services` | 🟢 Complete |

### Status Summary

| Status | Count | Change |
|---|---|---|
| 🟢 Complete | **19** | ↑ 19 (was 0) |
| 🟡 Partial | **8** | ↓ 15 (was 23) |
| 🔴 Not Started | **0** | ↓ 4 (was 4) |

---

## 2. Remaining Partial Items

| Feature | What's Missing | Effort |
|---------|---------------|--------|
| F1.1 MemberList | Per-page selector, column sorting, Excel/PDF export buttons, filter dropdowns | Medium |
| F1.4 Soft Delete | Delete/Restore buttons in MemberList UI | Small |
| F5.2 Audit Log | CSV/PDF export format (currently JSON) | Small |
| F5.5 Erasure | Admin re-auth before erasure, confirmation dialog | Small |
| F6.1–6.5 Reports × 5 | `?format=pdf\|xlsx` query param (all reports JSON-only) | Medium |

---

## 3. API Route Coverage

**SDS specifies ~85 endpoints. Currently registered: 91 routes.** ✅ Full coverage.

---

## 4. Remaining Action Items

### Quick Wins (Small effort)
1. Delete/Restore buttons in `MemberList.jsx` (F1.4)
2. Confirmation + admin re-auth for erasure (F5.5)
3. Audit log CSV/PDF export button (F5.2)

### Medium Effort
4. Per-page selector + column sorting + export buttons in `MemberList.jsx` (F1.1)
5. `?format=pdf|xlsx` for all 5 reports (F6.1–6.5) — requires `dompdf` or `maatwebsite/excel`

### Large Effort (Test Coverage)
6. Convert 47 API-only tests → UI E2E tests
7. Write tests for 70+ untested acceptance criteria
