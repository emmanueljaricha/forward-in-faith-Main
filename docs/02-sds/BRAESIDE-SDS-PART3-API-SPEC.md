# BRAESIDE SDS — PART 3: REST API SPECIFICATION
## Complete Endpoint Design for Laravel Rewrite

**Version:** 2.0 | **Date:** 2026-03-09  
**Base URL:** `/api/v1` | **Auth:** Bearer JWT | **Format:** JSON

---

## GLOBAL CONVENTIONS

### Authentication
```
Header: Authorization: Bearer <jwt_token>
JWT Claims: { sub: user_id, name: username, role: access_level, assembly_id: INT, iat, exp }
Token Lifetime: 60 minutes (configurable via AUTH_TOKEN_LIFETIME_MINUTES)
Refresh: POST /api/v1/auth/refresh (returns new token)
```

### Error Response Format
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["The email field must be a valid email address."],
    "name": ["The name field is required."]
  },
  "error_code": "VALIDATION_ERROR"
}
```

### Pagination (All list endpoints)
```
Query Params: ?page=1&per_page=20&sort=name&order=asc
Response Headers: X-Total-Count, X-Page, X-Per-Page, X-Total-Pages
Response Body: { "data": [...], "meta": { "current_page", "per_page", "total", "last_page" } }
```

### Rate Limiting
- Auth endpoints: 10 req/min
- Write endpoints: 60 req/min  
- Read endpoints: 120 req/min
- SMS endpoints: 30 req/min

---

## GROUP 1: AUTHENTICATION

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 1 | POST | `/auth/login` | No | User login |
| 2 | POST | `/auth/logout` | Yes | Invalidate token |
| 3 | POST | `/auth/refresh` | Yes | Refresh JWT |
| 4 | POST | `/auth/forgot-password` | No | Request reset email |
| 5 | POST | `/auth/reset-password` | No | Reset with token |
| 6 | PUT | `/auth/change-password` | Yes | Change own password |
| 7 | GET | `/auth/me` | Yes | Get current user profile |
| 8 | POST | `/auth/2fa/verify` | Partial | Verify TOTP/email code |

### POST `/auth/login`
```
Request:  { "username": "string (required)", "password": "string (required)" }
Success (200): { "token": "jwt...", "user": { id, name, role, assembly_id }, "expires_at": "ISO8601" }
Errors: 401 Invalid credentials | 403 Account disabled | 423 Account locked (3 failed attempts)
Side Effects: Audit log (login/failed login), lockout tracking
```

### PUT `/auth/change-password`
```
Request:  { "current_password": "string", "new_password": "string (min 8, 1 upper, 1 digit, 1 symbol)", "new_password_confirmation": "string" }
Success (200): { "message": "Password changed successfully" }
Errors: 422 Validation | 401 Current password incorrect
```

---

## GROUP 2: MEMBERS

| # | Method | Path | Auth | Roles | Description |
|---|--------|------|------|-------|-------------|
| 9 | GET | `/members` | Yes | Admin, User | List members (paginated, filtered) |
| 10 | POST | `/members` | Yes | Admin, User | Create member |
| 11 | GET | `/members/{id}` | Yes | Admin, User | Get member detail |
| 12 | PUT | `/members/{id}` | Yes | Admin, User | Update member |
| 13 | DELETE | `/members/{id}` | Yes | Admin | Soft delete member |
| 14 | POST | `/members/{id}/restore` | Yes | Admin | Restore soft-deleted |
| 15 | POST | `/members/import` | Yes | Admin | Bulk import from Excel |
| 16 | GET | `/members/export` | Yes | Admin, User | Export filtered list |
| 17 | GET | `/members/{id}/financial-summary` | Yes | Admin, User | Tithe/pledge history |

### GET `/members`
```
Query Params:
  ?search=john                    # Searches name, surname, email, cell
  &membership_type=Full Member    # Filter
  &status_level=Active            # Filter
  &church_title=Pastor            # Filter
  &assembly_id=5                  # Filter (auto-applied for User role)
  &cell_group_id=3                # Filter
  &include_deleted=true           # Show soft-deleted (Admin only)
  &page=1&per_page=20
  &sort=surname&order=asc

Response (200):
{
  "data": [
    {
      "member_id": 1,
      "name": "John", "surname": "Doe",
      "email": "john@example.com", "cell": "+27612345678",
      "join_date": "2024-01-15", "membership_type": "Full Member",
      "status_level": "Active", "church_title": "Deacon",
      "assembly": "Ultra City", "cell_group": "Group A",
      "deleted_at": null
    }
  ],
  "meta": { "current_page": 1, "per_page": 20, "total": 150, "last_page": 8 }
}
```

### POST `/members`
```
Request Body:
{
  "title_id": 1,
  "name": "John",                 // required, 1-100 chars, alpha+spaces
  "surname": "Doe",               // required, 1-100 chars, alpha+spaces
  "email": "john@example.com",    // optional, valid email, unique
  "cell": "+27612345678",         // optional, SA E.164 format
  "telephone": "0115551234",      // optional
  "address": "123 Main St",      // optional, max 500 chars
  "gender": "M",                  // required, enum(M, F, Other)
  "dob": "1990-05-15",           // required, not future, age >= 16
  "marital": "Single",           // optional, enum
  "nationality_id": 1,           // optional, must exist in nationality table
  "native_language_id": 1,       // optional, must exist in language table
  "church_title_id": 5,          // optional, must exist
  "department_id": 2,            // optional, must exist
  "membership_type": "Full Member", // required, must exist
  "assembly_id": 3,              // required, user must have access
  "cell_group_id": 7,            // optional, must belong to assembly
  "join_date": "2024-01-15"      // optional, default today, not future
}

Success (201): { "data": { "member_id": 42, ...full member object... } }
Errors:
  400: { "message": "At least one of email or cell is required" }
  409: { "message": "Email already registered", "existing_member_id": 15 }
  422: { "errors": { "dob": ["Member must be at least 16 years old"] } }
  403: { "message": "Cannot register members in assembly 5" }

Side Effects:
  - Audit log: action=member_created
  - If membership_type='New Believer': dispatch NewBelieverWelcomeJob (SMS + email)
```

### PUT `/members/{id}`
```
Request: Same fields as POST (all optional, partial update)
Additional Header: If-Unmodified-Since: <timestamp> (optimistic locking)
Success (200): Updated member object
Errors: 409 Conflict (concurrent edit), 422 Validation
Side Effects: Audit log with changed fields (old→new values)
```

---

## GROUP 3: TITHES

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 18 | GET | `/tithes` | Yes | List tithes (paginated) |
| 19 | POST | `/tithes` | Yes | Record tithe |
| 20 | GET | `/tithes/{id}` | Yes | Get tithe detail |
| 21 | GET | `/tithes/{id}/receipt` | Yes | Download PDF receipt |

### POST `/tithes`
```
Request:
{
  "member_id": 42,             // required, must exist, active
  "amount": 500.00,            // required, > 0, <= 999999.99
  "date_paid": "2026-03-09",   // required, not future
  "payment_mode": "Cash"       // required, must exist in payment_mode
}

Success (201):
{
  "data": {
    "tithe_id": 101,
    "receipt": "RCPT-UC-2026-03-00001",
    "member_name": "John Doe",
    "amount": 500.00,
    "sms_queued": true,
    "email_queued": true
  }
}

Errors: 422 Validation | 403 No access to member's assembly
Side Effects: TitheRecordedJob dispatched (SMS + email + PDF receipt)
```

---

## GROUP 4: OFFERINGS

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 22 | GET | `/offerings` | Yes | List offerings |
| 23 | POST | `/offerings` | Yes | Record offering |
| 24 | GET | `/offerings/{id}` | Yes | Get offering detail |

---

## GROUP 5: PLEDGES

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 25 | GET | `/pledges` | Yes | List pledges |
| 26 | POST | `/pledges` | Yes | Create pledge |
| 27 | GET | `/pledges/{id}` | Yes | Get pledge detail |
| 28 | POST | `/pledges/{id}/payments` | Yes | Record pledge payment |
| 29 | GET | `/pledges/{id}/payments` | Yes | List pledge payments |

### POST `/pledges/{id}/payments`
```
Request: { "amount_paid": 200.00, "date": "2026-03-09" }
Validation: amount_paid > 0 AND amount_paid <= pledge.balance_due
Success (201): Updated pledge with new balance
Side Effects: Update pledge balance, SMS receipt, audit log
```

---

## GROUP 6: CELL GROUPS

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 30 | GET | `/cell-groups` | Yes | List groups |
| 31 | POST | `/cell-groups` | Yes | Create group |
| 32 | GET | `/cell-groups/{id}` | Yes | Get group + members |
| 33 | PUT | `/cell-groups/{id}` | Yes | Update group |
| 34 | DELETE | `/cell-groups/{id}` | Yes | Soft delete group |
| 35 | POST | `/cell-groups/{id}/members` | Yes | Assign member(s) |
| 36 | DELETE | `/cell-groups/{id}/members/{memberId}` | Yes | Remove member |
| 37 | GET | `/cell-groups/{id}/activities` | Yes | List activities |
| 38 | POST | `/cell-groups/{id}/activities` | Yes | Record activity |
| 39 | GET | `/cell-group-areas` | Yes | List areas |
| 40 | POST | `/cell-group-areas` | Yes | Create area |

---

## GROUP 7: ANNOUNCEMENTS (SMS)

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 41 | GET | `/announcements` | Yes | List announcements |
| 42 | POST | `/announcements` | Yes | Send bulk SMS |
| 43 | GET | `/announcements/{id}` | Yes | Get detail + delivery status |
| 44 | POST | `/announcements/preview` | Yes | Preview recipient count |

### POST `/announcements`
```
Request:
{
  "announcement": "Service this Sunday at 9 AM. Don't miss!",  // required, max 480 chars
  "target_church_titles": ["Pastor", "Elder", "Deacon"],       // required, min 1
  "target_assembly_ids": [3, 5],                                // required, min 1
  "scheduled_at": null                                          // optional, ISO8601 for deferred send
}

Pre-check: User must have announcements.send permission
Success (202): { "announcement_id": 15, "estimated_recipients": 87, "status": "queued" }
Errors: 403 No permission | 422 Validation
```

### POST `/announcements/preview`
```
Request: { "target_church_titles": [...], "target_assembly_ids": [...] }
Response (200): { "estimated_recipients": 87 }
```

---

## GROUP 8: ADMINISTRATION

| # | Method | Path | Auth | Roles | Description |
|---|--------|------|------|-------|-------------|
| 45 | GET | `/users` | Yes | Admin | List system users |
| 46 | POST | `/users` | Yes | Admin | Create user |
| 47 | GET | `/users/{id}` | Yes | Admin | Get user detail |
| 48 | PUT | `/users/{id}` | Yes | Admin | Update user |
| 49 | PATCH | `/users/{id}/disable` | Yes | Admin | Disable user |
| 50 | POST | `/users/{id}/reset-password` | Yes | Admin | Force password reset |
| 51 | GET | `/audit-log` | Yes | Admin | Query audit log |
| 52 | GET | `/audit-log/export` | Yes | Admin | Export audit CSV |

### GET `/audit-log`
```
Query: ?from=2026-01-01&to=2026-03-09&user=john&table=tithing&action=add&page=1&per_page=50
Response: Paginated list of audit entries (immutable, no edit/delete)
```

---

## GROUP 9: REPORTS & DASHBOARD

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 53 | GET | `/dashboard/stats` | Yes | KPI summary (counts, totals) |
| 54 | GET | `/dashboard/member-growth` | Yes | 12-month growth chart data |
| 55 | GET | `/dashboard/tithe-trend` | Yes | 12-month tithe chart data |
| 56 | GET | `/reports/members` | Yes | Member report (PDF/Excel) |
| 57 | GET | `/reports/tithes` | Yes | Tithe report |
| 58 | GET | `/reports/offerings` | Yes | Offering report |
| 59 | GET | `/reports/cell-groups` | Yes | Cell group activity report |
| 60 | GET | `/reports/sunday-services` | Yes | Sunday services report |

### GET `/dashboard/stats`
```
Response (200):
{
  "total_members": 452,
  "new_members_this_month": 12,
  "total_tithes_this_month": 45250.00,
  "total_offerings_this_month": 12800.00,
  "active_cell_groups": 15,
  "pending_pledges": 8
}
```

---

## GROUP 10: LOOKUPS

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 61 | GET | `/lookups/titles` | Yes | List titles |
| 62 | GET | `/lookups/nationalities` | Yes | List nationalities |
| 63 | GET | `/lookups/languages` | Yes | List languages |
| 64 | GET | `/lookups/church-titles` | Yes | List church titles |
| 65 | GET | `/lookups/departments` | Yes | List departments |
| 66 | GET | `/lookups/membership-types` | Yes | List membership types |
| 67 | GET | `/lookups/payment-modes` | Yes | List payment modes |
| 68 | GET | `/lookups/pledge-statuses` | Yes | List pledge statuses |
| 69 | GET | `/lookups/countries` | Yes | List countries |
| 70 | GET | `/lookups/provinces?country_id=1` | Yes | Cascading provinces |
| 71 | GET | `/lookups/districts?province_id=1` | Yes | Cascading districts |
| 72 | GET | `/lookups/regions?district_id=1` | Yes | Cascading regions |
| 73 | GET | `/lookups/assemblies?region_id=1` | Yes | Cascading assemblies |
| 74 | GET | `/lookups/speakers` | Yes | List speakers |

---

## GROUP 11: POPIA COMPLIANCE

| # | Method | Path | Auth | Roles | Description |
|---|--------|------|------|-------|-------------|
| 75 | GET | `/members/{id}/data-export` | Yes | Admin | Generate DSAR export (ZIP) |
| 76 | DELETE | `/members/{id}/right-to-erasure` | Yes | Admin | Permanently anonymize member data |
| 77 | GET | `/members/{id}/consents` | Yes | Admin, User | List member's consent records |
| 78 | POST | `/members/{id}/consents` | Yes | Admin, User | Record new consent |
| 79 | DELETE | `/members/{id}/consents/{type}` | Yes | Admin | Revoke specific consent |

### GET `/members/{id}/data-export`
```
Response (202): { "job_id": "uuid", "status": "processing", "download_url": null }
  → Poll GET /jobs/{job_id}/status until complete, then download_url populated
Response (200 when ready): { "download_url": "/api/v1/downloads/dsar_42_20260309.zip", "expires_at": "ISO8601" }
Rate Limit: 5 per admin per day
Errors: 404 Member not found | 429 Rate limited
```

### DELETE `/members/{id}/right-to-erasure`
```
Request: { "admin_password": "string (re-authentication required)" }
Pre-check: Auto-generates DSAR export archive before anonymizing
Response (200): { "message": "Member data anonymized", "fields_affected": 12, "dsar_archive": "dsar_42_20260309.zip" }
Errors: 401 Password incorrect | 404 Member not found
Side Effects: Anonymize PII, retain financial amounts, audit log action=right_to_erasure
```

---

## GROUP 12: ASYNC JOB STATUS

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 80 | GET | `/jobs/{id}/status` | Yes | Check background job progress |

### GET `/jobs/{id}/status`
```
Response (200):
{
  "job_id": "uuid",
  "type": "bulk_sms | member_import | report_generation | dsar_export",
  "status": "queued | processing | completed | failed",
  "progress": { "total": 87, "completed": 45, "failed": 2 },
  "result_url": "/api/v1/downloads/...",  // null until completed
  "created_at": "ISO8601",
  "completed_at": "ISO8601"
}
```

---

## GROUP 13: WEBHOOKS

| # | Method | Path | Auth | Description |
|---|--------|------|------|-------------|
| 81 | POST | `/webhooks/sms/delivery-report` | API Key | SMS provider DLR callback |

### POST `/webhooks/sms/delivery-report`
```
Auth: X-Webhook-Secret header (shared secret with provider)
Request (Clickatell format):
{
  "messageId": "abc123",
  "status": "DELIVERED",
  "statusCode": 4,
  "timestamp": "2026-03-09T12:00:00Z"
}
Side Effects: Update announcement_sms_log.status and delivered_at
```

---

## GROUP 14: SMS TEMPLATES

| # | Method | Path | Auth | Roles | Description |
|---|--------|------|------|-------|-------------|
| 82 | GET | `/sms-templates` | Yes | Admin | List all templates |
| 83 | GET | `/sms-templates/{id}` | Yes | Admin | Get template detail |
| 84 | PUT | `/sms-templates/{id}` | Yes | Admin | Update template content |
| 85 | POST | `/sms-templates/{id}/preview` | Yes | Admin | Preview with sample data |

---

## BUSINESS ERROR CODES

| Code | HTTP | Message |
|------|------|---------|
| `VALIDATION_ERROR` | 422 | Field validation failed (see `errors` object) |
| `DUPLICATE_EMAIL` | 409 | Email already registered to another active member |
| `MEMBER_SUSPENDED` | 400 | Cannot perform action on suspended member |
| `MEMBER_NOT_FOUND` | 404 | Member does not exist or has been erased |
| `INSUFFICIENT_BALANCE` | 400 | Pledge payment exceeds balance due |
| `RECEIPT_COLLISION` | 500 | Receipt number generation failed — retry |
| `SMS_DELIVERY_FAILED` | 200 | Tithe/pledge recorded but SMS failed (partial success) |
| `ASSEMBLY_ACCESS_DENIED` | 403 | User does not have access to this assembly |
| `RATE_LIMIT_EXCEEDED` | 429 | Too many requests — retry after `Retry-After` header |
| `CONCURRENT_EDIT` | 409 | Record modified by another user since load |
| `ERASURE_AUTH_FAILED` | 401 | Admin password incorrect for erasure confirmation |

---

## REPORT ENDPOINT QUERY PARAMETERS

All report endpoints (`GET /reports/*`) share these common params:

```
?from=2026-01-01          # Start date (required)
&to=2026-03-09            # End date (required)
&assembly_id=5            # Filter by assembly (auto-applied for User role)
&format=json              # Default: json. Options: json | pdf | xlsx
&group_by=member          # Grouping: member | month | assembly (varies by report)
&page=1&per_page=50       # Pagination (json format only)
```

When `format=pdf` or `format=xlsx`, response is a file download with appropriate `Content-Type` header.

---

## ENDPOINT SUMMARY

| Group | Endpoints | Priority |
|-------|-----------|----------|
| Authentication | 8 | P1 |
| Members | 9 | P1 |
| Tithes | 4 | P1 |
| Offerings | 3 | P1 |
| Pledges | 5 | P1 |
| Cell Groups | 11 | P1 |
| Announcements | 4 | P1 |
| Administration | 8 | P1 |
| Reports/Dashboard | 8 | P2 |
| Lookups | 14 | P1 |
| POPIA Compliance | 5 | P1 |
| Async Job Status | 1 | P1 |
| Webhooks | 1 | P2 |
| SMS Templates | 4 | P2 |
| **Total** | **85** | |
