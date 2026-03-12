# BRAESIDE SDS — PART 1: FEATURE SPECIFICATIONS
## Complete User Stories with Acceptance Criteria

**Version:** 2.0 | **Date:** 2026-03-09  
**Tech Stack:** Laravel 11 + React 18 + TailwindCSS 3 + MySQL 8

---

# MODULE 1: MEMBER MANAGEMENT

## F1.1 — View Member List

| Attribute | Value |
|-----------|-------|
| **ID** | F1.1 |
| **Effort** | Small |
| **Dependencies** | `people_info` table, Auth, RBAC |

**User Story:** As a Church Administrator, I want to view a paginated list of members in my assembly so that I can manage membership records.

**Acceptance Criteria:**
1. Display columns: Name, Surname, Email, Cell, Join Date, Membership Type, Status, Church Title
2. Support pagination: 10 / 20 / 50 / 100 records per page (default 20)
3. Support column sorting (click header to toggle ASC/DESC)
4. Filter by: membership_type, status_level, cell_group, church_title, assembly
5. Global search by name, surname, email, or cell (case-insensitive, partial match)
6. Default filter: `membership_type = 'Full Member'` AND `deleted_at IS NULL`
7. Data filtered by user's assembly (`assemblyID` from session)
8. Admin role sees all assemblies; User role sees only assigned assembly
9. Export to Excel (.xlsx) with current filters applied
10. Export to PDF with current filters applied
11. "Add Member" button visible if user has `members.create` permission

**Business Rules:**
- Soft-deleted members hidden by default; toggle "Show Deleted" to reveal
- Maximum 500 records per export (prevent server overload)

---

## F1.2 — Add New Member

| Attribute | Value |
|-----------|-------|
| **ID** | F1.2 |
| **Effort** | Medium |
| **Dependencies** | F1.1, SMS Service, Email Service, Audit |

**User Story:** As a Church Administrator, I want to register a new church member so that their membership and contact details are tracked.

**Acceptance Criteria:**
1. Form fields displayed in sections:
   - **Personal:** title (dropdown), name (required), surname (required), gender (radio: M/F/Other), dob (date picker, required)
   - **Contact:** email (optional), cell (optional), telephone (optional), address (textarea)
   - **Church:** membership_type (required, dropdown), church_title (dropdown), department (dropdown), assembly (auto-set from session, editable for Admin), cell_group (dropdown filtered by assembly)
   - **Demographics:** nationality (dropdown), native_language (dropdown), marital_status (dropdown: Single/Married/Divorced/Widowed)
   - **Geographic:** country → province → district → region → assembly (cascading dropdowns)
2. At least one of email or cell must be provided
3. Email validated: RFC 5322 format, unique across all active members
4. Cell validated: South African E.164 format (`+27XXXXXXXXX`), last 9 digits extracted
5. DOB cannot be future date; member must be ≥16 years old
6. Join date defaults to today; cannot be future date
7. Duplicate detection: warn if name+surname+dob match existing member
8. On save: audit log entry created (action: `member_created`)
9. On save: if `membership_type = 'New Believer'` → trigger welcome SMS + email workflow
10. On save: show success toast "Member registered successfully"
11. Form resets after save (ready for next entry)

**Validation Rules:**

| Field | Type | Required | Validation | Max Length |
|-------|------|----------|------------|-----------|
| `name` | string | Yes | Alpha + spaces, Title Case normalized | 100 |
| `surname` | string | Yes | Alpha + spaces, Title Case normalized | 100 |
| `email` | string | Conditional | RFC 5322 email, unique, lowercase normalized | 254 |
| `cell` | string | Conditional | SA mobile: `/^(\+27|0)[6-8][0-9]{8}$/`, normalized to +27 | 20 |
| `telephone` | string | No | Digits, spaces, hyphens, parentheses | 20 |
| `gender` | enum | Yes | `M`, `F`, `Other` | — |
| `dob` | date | Yes | Not future, age ≥ 16 | — |
| `marital` | enum | No | `Single`, `Married`, `Divorced`, `Widowed` | — |
| `membership_type` | FK | Yes | Must exist in `membership_type` table | — |
| `church_title` | FK | No | Must exist in `church_title` table | — |
| `department` | FK | No | Must exist in `department` table | — |
| `nationality` | FK | No | Must exist in `nationality` table | — |
| `native_language` | FK | No | Must exist in `language` table | — |
| `assembly_id` | FK | Yes | Must exist in `tb_assembly`, user must have access | — |
| `cell_group_id` | FK | No | Must exist in `cell_groups` AND belong to same assembly | — |
| `address` | text | No | Free text | 500 |
| `join_date` | date | No | Default today, not future | — |

**Edge Cases:**
- Previously soft-deleted member with same email → offer to restore instead
- Same name+DOB in different assembly → allow (different person)
- Data entry interrupted → no auto-save (form state lost)
- Admin registering for different assembly → validate Admin has cross-assembly permission

---

## F1.3 — Edit Member

| Attribute | Value |
|-----------|-------|
| **ID** | F1.3 |
| **Effort** | Small |
| **Dependencies** | F1.2, Audit, Record Locking |

**User Story:** As a Church Administrator, I want to update a member's information so that records stay current.

**Acceptance Criteria:**
1. Form pre-populated with current member data
2. All fields editable except `member_id`, `created_at`, `created_by`
3. Same validation rules as F1.2 (Add Member)
4. Optimistic locking: if another user edited since load, show conflict warning
5. Audit log records ONLY changed fields with old→new values
6. On save: show success toast "Member updated successfully"
7. Track `updated_at` and `updated_by` automatically

**Business Rules:**
- Changing `membership_type` to 'New Believer' does NOT re-trigger welcome SMS
- Changing `assembly_id` requires Admin role
- Changing `email` re-validates uniqueness

---

## F1.4 — Soft Delete Member

| Attribute | Value |
|-----------|-------|
| **ID** | F1.4 |
| **Effort** | Small |
| **Dependencies** | F1.1, Audit |

**User Story:** As a Church Administrator, I want to deactivate a member so they no longer appear in active lists but records are preserved.

**Acceptance Criteria:**
1. Confirmation dialog: "Are you sure you want to deactivate [Name Surname]?"
2. Set `deleted_at = NOW()`, `deleted_by = current_user_id`
3. Member hidden from default list views
4. Toggle "Show Deleted" filter to see soft-deleted members (greyed out)
5. "Restore" button available on soft-deleted members
6. After 90 days, scheduled job permanently deletes (hard delete) — configurable retention
7. Audit log: action = `member_deactivated`
8. Related financial records (tithes, pledges) are NOT deleted — orphan protection

---

## F1.5 — View Member Profile

| Attribute | Value |
|-----------|-------|
| **ID** | F1.5 |
| **Effort** | Small |
| **Dependencies** | F1.1 |

**User Story:** As a Church Administrator, I want to view a member's complete profile including their financial history so that I have full context.

**Acceptance Criteria:**
1. Display all member fields in read-only card layout
2. Tabs: Personal Info | Financial History | Cell Group | Activity Log
3. Financial History tab: list of tithes, offerings, pledges with totals
4. Cell Group tab: current assignment, history of assignments
5. Activity Log tab: audit trail for this member (add, edit, status changes)
6. "Edit" button (if permission) navigates to F1.3
7. "Print" button generates PDF profile card

---

## F1.6 — Import Members (Bulk)

| Attribute | Value |
|-----------|-------|
| **ID** | F1.6 |
| **Effort** | Large |
| **Dependencies** | F1.2, Queue |

**User Story:** As a Church Administrator, I want to import members from an Excel file so that I can migrate data from other systems.

**Acceptance Criteria:**
1. Upload `.xlsx` or `.csv` file (max 5MB, max 1000 rows)
2. Column mapping screen: map spreadsheet columns to member fields
3. Validation preview: show valid rows (green) vs. invalid rows (red) with error details
4. User can correct errors in-app or re-upload
5. Import runs as background job (Laravel Queue) — show progress bar
6. On completion: summary "Imported X members, Y errors"
7. Download error report as CSV
8. All imported members get `membership_type = 'Full Member'` unless specified
9. Duplicate detection per row (email match)

---

# MODULE 2: FINANCIAL MANAGEMENT

## F2.1 — Record Tithe

| Attribute | Value |
|-----------|-------|
| **ID** | F2.1 |
| **Effort** | Medium |
| **Dependencies** | F1.1, SMS Service, Email Service, Audit |

**User Story:** As a Church Administrator, I want to record a member's tithe payment and automatically send them a receipt via SMS and email.

**Acceptance Criteria:**
1. Form fields: member (autocomplete search by name/surname), amount (currency), date_paid (date picker, default today), payment_mode (dropdown), receipt_number (auto-generated)
2. Receipt number format: `RCPT-{ASSEMBLY_CODE}-{YYYY}-{MM}-{NNNNN}` (auto-increment per assembly per month)
3. Amount: positive, max 999,999.99, two decimal places
4. `receipted_by` auto-set to current user's fullname
5. On save → async job fires:
   a. Generate SMS receipt from template in `tb_messages` (typeID=1, nameID=1)
   b. Send SMS via configured provider (Clickatell/BulkSMS)
   c. Generate HTML email receipt (branded template)
   d. Send email via SMTP
   e. Generate PDF receipt, store in `/uploads/receipts/`
6. Track: `sms_sent` (bool), `email_sent` (bool), `receipt_pdf_path` (string)
7. Audit log: action = `tithe_recorded`, amount, member_id
8. Show toast: "Tithe recorded. Receipt sent to [cell] and [email]"

**Event Workflow — Tithe Recorded:**

```
Pre-conditions:
  - Member must exist and status_level != 'Suspended'
  - Amount > 0 AND <= 999,999.99
  - User must have `tithes.create` permission
  - User must have access to member's assembly

Sequence:
  1. Validate inputs (amount, member, date)
     → Fail: 422 Validation Error with field details
  2. Generate receipt number (atomic DB sequence per assembly+month)
     → Fail: 500 — rollback, retry once
  3. INSERT tithe record into `tithing` table
     → Fail: 500 — DB error
  4. Dispatch TitheRecordedJob to queue:
     4a. Lookup member: name, surname, email, cell
     4b. Load SMS template from tb_messages
     4c. Parse template variables: {name}, {amount}, {date}, {receipt_no}
     4d. Send SMS (timeout 10s, 3 retries, exponential backoff)
         → Fail: Log warning, set sms_sent=false, continue
     4e. Render email HTML template
     4f. Send email (timeout 30s, 2 retries)
         → Fail: Log warning, set email_sent=false, continue
     4g. Generate PDF receipt
         → Fail: Log error, continue (user can regenerate)
     4h. Update tithe record: sms_sent, email_sent, receipt_pdf_path
  5. Create audit log entry
  6. Return success response with receipt details

Rollback Strategy:
  - SMS/email failures: best-effort, do NOT rollback tithe record
  - Receipt number collision: retry with next sequence
  - DB failure: full rollback, return 500
```

**Validation Rules:**

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `member_id` | FK | Yes | Must exist in `people_info`, active, user has assembly access |
| `amount` | decimal(10,2) | Yes | > 0, ≤ 999,999.99 |
| `date_paid` | date | Yes | Not future, not > 1 year ago |
| `payment_mode` | FK | Yes | Must exist in `payment_mode` |
| `receipt` | string | Auto | Auto-generated, unique |

---

## F2.2 — Record Freewill Offering

| Attribute | Value |
|-----------|-------|
| **ID** | F2.2 |
| **Effort** | Small |
| **Dependencies** | Audit |

**User Story:** As a Church Administrator, I want to record a freewill offering collection so that church finances are tracked.

**Acceptance Criteria:**
1. Form fields: date (default today), amount_received (currency, required)
2. Geographic fields auto-set from session (country/province/district/region/assembly)
3. Audit log: action = `offering_recorded`
4. No SMS/email sent (offerings are aggregate, not per-member)

---

## F2.3 — Create Pledge

| Attribute | Value |
|-----------|-------|
| **ID** | F2.3 |
| **Effort** | Medium |
| **Dependencies** | F1.1, Audit |

**User Story:** As a Church Administrator, I want to record a pledge commitment from a member so that pledge fulfillment can be tracked.

**Acceptance Criteria:**
1. Form: member (autocomplete), amount_pledged (currency), date, date_to_honour_pledge, pledge_towards (dropdown), pledge_status (default 'Open')
2. `balance_due` initially equals `amount_pledged`
3. `payments_to_date` initially 0
4. SMS notification sent to member: "You have pledged ZAR {amount} towards {pledge_towards}. Due: {date_to_honour}"
5. Audit log: action = `pledge_created`

---

## F2.4 — Honour Pledge (Record Pledge Payment)

| Attribute | Value |
|-----------|-------|
| **ID** | F2.4 |
| **Effort** | Medium |
| **Dependencies** | F2.3, SMS Service |

**User Story:** As a Church Administrator, I want to record a payment against a pledge so that the member's pledge balance is updated.

**Acceptance Criteria:**
1. Form: pledge (dropdown, show member name + amount + balance), amount_paid, date, receipt_no (auto-generated)
2. `amount_paid` must be > 0 and ≤ `balance_due`
3. On save: update pledge record: `payments_to_date += amount_paid`, `balance_due -= amount_paid`
4. If `balance_due == 0` → set `pledge_status = 'Honoured'`
5. SMS receipt sent to member
6. Audit log: action = `pledge_payment`

---

# MODULE 3: CELL GROUP MANAGEMENT

## F3.1 — Manage Cell Groups (CRUD)

| Attribute | Value |
|-----------|-------|
| **ID** | F3.1 |
| **Effort** | Small |
| **Dependencies** | F1.1 (member lookup for leader) |

**User Story:** As a Church Administrator, I want to create and manage cell groups so that members can be organized into small groups.

**Acceptance Criteria:**
1. List view: group_name, leader_name, leader_surname, cell_group_area, member_count
2. Add: group_name (required, unique per assembly), leader (member autocomplete), cell_group_area (dropdown)
3. Edit: all fields editable
4. Delete: soft-delete, reassign members first (prompt)
5. View: show group details + list of assigned members

**Fields:**

| Column | Type | Description |
|--------|------|-------------|
| `group_id` | INT PK AI | Unique group ID |
| `group_name` | VARCHAR(100) | Group display name |
| `leader_name` | VARCHAR(100) | Leader first name |
| `leader_surname` | VARCHAR(100) | Leader surname |
| `cell_group_area` | VARCHAR(100) | Area name |
| `memberID` | INT FK | Leader member_id |
| `area_id` | INT FK | FK to cell_group_area |
| `countryID..assemblyID` | INT FK | Geographic hierarchy |

---

## F3.2 — Assign Members to Cell Groups

| Attribute | Value |
|-----------|-------|
| **ID** | F3.2 |
| **Effort** | Small |
| **Dependencies** | F3.1, F1.1 |

**Acceptance Criteria:**
1. From cell group view: "Add Members" button → multi-select member picker
2. Members filterable by name, already assigned members highlighted
3. A member belongs to exactly one cell group at a time
4. Reassigning removes from previous group automatically

---

## F3.3 — Record Cell Group Activity

| Attribute | Value |
|-----------|-------|
| **ID** | F3.3 |
| **Effort** | Small |
| **Dependencies** | F3.1 |

**Acceptance Criteria:**
1. Form: group (dropdown), date, theme, summary (textarea), attendance_register (number), new_believers (number), visitors (number), freewill_offering (currency)
2. Linked to cell group via `group_id`
3. Viewable in cell group detail page

---

# MODULE 4: SMS & COMMUNICATIONS

## F4.1 — Send SMS Announcement

| Attribute | Value |
|-----------|-------|
| **ID** | F4.1 |
| **Effort** | Medium |
| **Dependencies** | F1.1, SMS Service, Queue |

**User Story:** As a Church Administrator, I want to send a bulk SMS announcement to selected church groups so that members receive timely communications.

**Acceptance Criteria:**
1. Form: announcement text (textarea, character counter, max 480 chars = 3 SMS), target groups (multi-select church_titles), target assemblies (multi-select)
2. Preview: show estimated recipient count before sending
3. Permission check: `$_SESSION["NoAccess"]` equivalent → `announcements.send` permission
4. On submit: background job queries `people_info WHERE church_title IN (:titles) AND assemblyID IN (:assemblies) AND cell IS NOT NULL`
5. Loop: queue individual SMS sends (not blocking HTTP request)
6. Track: total_sent, total_failed, per-recipient status
7. Show progress: "Sending... X/Y completed"
8. Audit log with recipient count and message preview

**Event Workflow — SMS Announcement:**

```
Pre-conditions:
  - User has `announcements.send` permission
  - At least one target group selected
  - At least one target assembly selected
  - Message not empty, ≤ 480 characters

Sequence:
  1. Validate inputs
  2. INSERT announcement record
  3. Query recipients: SELECT cell FROM people_info WHERE church_title REGEXP(:titles) AND assemblyID IN(:assemblies) AND cell IS NOT NULL AND deleted_at IS NULL
  4. For each recipient (queued as batch job):
     a. Normalize phone number to E.164
     b. Send SMS (timeout 10s, 2 retries)
     c. Log result (sent/failed)
  5. Update announcement: total_sent, total_failed
  6. Notify admin when batch complete

Concurrency: Max 10 concurrent SMS sends per batch
Rate Limit: Max 100 SMS per minute per provider account
Error Handling: Individual failures don't stop batch; log per-recipient errors
```

---

## F4.2 — View SMS History

| Attribute | Value |
|-----------|-------|
| **ID** | F4.2 |
| **Effort** | Small |

**Acceptance Criteria:**
1. List: date, message preview (truncated 50 chars), sent_by, total_recipients, success_count, failure_count
2. Click to view full message + recipient list with delivery status
3. Filter by date range, sent_by

---

# MODULE 5: ADMINISTRATION & SECURITY

## F5.1 — User Management (CRUD)

| Attribute | Value |
|-----------|-------|
| **ID** | F5.1 |
| **Effort** | Medium |
| **Dependencies** | Auth, RBAC |

**Acceptance Criteria:**
1. List: Firstname, Surname, Username, Access Level, Email, Active status, Assembly
2. Add: all fields + password (validated: min 8 chars, 1 uppercase, 1 digit, 1 symbol)
3. Password hashed with bcrypt (cost=12) — NEVER stored or displayed in plaintext
4. Edit: all fields except password; separate "Reset Password" action
5. Disable: set `active = false` → user cannot login
6. Assign roles: Admin, User (granular permissions via `zaoga_ugrights`)
7. Assign geographic scope (country/province/district/region/assembly)

---

## F5.2 — Audit Log Viewer

| Attribute | Value |
|-----------|-------|
| **ID** | F5.2 |
| **Effort** | Small |

**Acceptance Criteria:**
1. List: datetime, ip, user, table, action, description (truncated)
2. Filter by: date range, user, table, action type
3. Click to expand full description (field changes detail)
4. Admin-only access
5. No edit/delete capability (immutable audit trail)
6. Export to CSV/PDF

---

## F5.3 — Dashboard

| Attribute | Value |
|-----------|-------|
| **ID** | F5.3 |
| **Effort** | Medium |

**User Story:** As a Church Administrator, I want to see a dashboard with key metrics so that I have an overview of church operations.

**Acceptance Criteria:**
1. KPI Cards: Total Members (active), New Members (this month), Total Tithes (this month), Total Offerings (this month)
2. Chart: Member growth trend (last 12 months, line chart)
3. Chart: Tithe collection trend (last 12 months, bar chart)
4. Recent Activity feed: last 10 audit entries
5. Quick actions: Add Member, Record Tithe, Send SMS
6. Data scoped to user's assembly (Admin sees all)

---

## F5.4 — Data Subject Access Request (DSAR)

| Attribute | Value |
|-----------|-------|
| **ID** | F5.4 |
| **Effort** | Medium |
| **Dependencies** | F1.1, Auth, POPIA Compliance |

**User Story:** As a Church Administrator, I want to export all data held about a member so that I can fulfill a POPIA data subject access request.

**Acceptance Criteria:**
1. "Export Member Data" button on member profile (Admin only)
2. Generates JSON/PDF bundle containing: all `people_info` fields, all tithes, all pledges, all cell group history, all audit entries, consent records
3. PII fields included unmasked (raw data for the subject)
4. Download as ZIP: `dsar_[member_id]_[date].zip`
5. Audit log: action = `dsar_export`, member_id, exported_by
6. Rate limit: max 5 DSAR exports per admin per day
7. Background job (queue) for large datasets; email download link when ready

---

## F5.5 — Right to Erasure (Right to be Forgotten)

| Attribute | Value |
|-----------|-------|
| **ID** | F5.5 |
| **Effort** | Medium |
| **Dependencies** | F1.4, F5.4, POPIA Compliance |

**User Story:** As a Church Administrator, I want to permanently erase all data about a member so that I can fulfill a POPIA right-to-erasure request.

**Acceptance Criteria:**
1. "Erase Member Data" button on member profile (Admin only, requires 2nd confirmation)
2. Two-step confirmation: first click → warning dialog; second click → enter admin password
3. Process:
   a. Export DSAR archive first (for legal records, retained 5 years)
   b. Anonymize `people_info`: replace name→"ERASED", email→null, cell→null, address→null, dob→null
   c. Anonymize `tithing`: replace firstname→"ERASED", surname→"ERASED" (keep financial amounts for tax)
   d. Remove from `tb_cellgroupmembers`
   e. Revoke all `consents`
   f. Anonymize audit entries: replace member name with "ERASED [member_id]"
4. Cannot undo — permanent action
5. Audit log: action = `right_to_erasure`, member_id, erased_by
6. Financial records (amounts, dates) retained for regulatory compliance but anonymized

**Business Rules:**
- Financial totals must be preserved (tax/accounting requirements)
- Member ID retained as tombstone (prevents re-use)
- Erasure request must be fulfilled within 30 days (POPIA requirement)

---

## F1.7 — New Believer Onboarding Workflow

| Attribute | Value |
|-----------|-------|
| **ID** | F1.7 |
| **Effort** | Medium |
| **Dependencies** | F1.2, SMS Service, Email Service, Queue |

**User Story:** As a Church Administrator, I want new believers to automatically receive a series of welcome messages over 30 days so that they feel supported and connected.

**Acceptance Criteria:**
1. Triggered when member registered with `membership_type = 'New Believer'` (F1.2)
2. Immediate: send welcome SMS + email (template from `tb_messages`)
3. Scheduled follow-ups (queued as delayed jobs):
   - Day 1: Welcome message (SMS)
   - Day 3: "Getting started" guide (email)
   - Day 7: Cell group invitation (SMS + email)
   - Day 14: Check-in message (SMS)
   - Day 30: Follow-up + survey link (email)
4. Templates stored in `sms_templates` table, editable by Admin
5. Member can opt-out: set `sms_consent = false` in `consents` table → cancel remaining messages
6. If member's cell or email is missing, skip that channel (don't fail)
7. Dashboard widget: "New Believers This Month" count + onboarding progress
8. Audit log: action = `onboarding_message_sent` per message

**Error Handling:**
- Failed SMS: retry once after 1 hour, then log and skip
- Failed email: retry once after 30 minutes, then log and skip
- Member deleted mid-onboarding: cancel all pending scheduled jobs

---

# MODULE 6: REPORTS

## F6.1 — Member Report

| Attribute | Value |
|-----------|-------|
| **ID** | F6.1 |
| **Effort** | Medium |
| **Dependencies** | F1.1 |

**User Story:** As a Church Administrator, I want to generate a member report filterable by various criteria so that I can analyze membership data.

**Acceptance Criteria:**
1. Filter panel: assembly (dropdown), membership_type (multi-select), church_title (multi-select), join_date range (date pickers), status_level (multi-select), gender, cell_group
2. Report columns: Name, Surname, Email, Cell, Join Date, Membership Type, Status, Church Title, Assembly, Cell Group
3. Summary row: Total members matching filter
4. Aggregations: breakdown by membership_type (pie chart), by gender (bar chart), by join_date (trend line)
5. Export to Excel (.xlsx): current filter applied, includes all columns, sheet name = "Members Report"
6. Export to PDF: landscape A4, company header, filter criteria shown, generated date/time, page numbers
7. Print button: browser print dialog with print-friendly layout
8. Data scoped by user's assembly (Admin sees all)

---

## F6.2 — Tithe Report

| Attribute | Value |
|-----------|-------|
| **ID** | F6.2 |
| **Effort** | Medium |
| **Dependencies** | F2.1 |

**User Story:** As a Church Administrator, I want to generate a tithe report showing per-member contributions for a date range so that I can track giving patterns.

**Acceptance Criteria:**
1. Filter: date_from, date_to (required), assembly, payment_mode, member (optional autocomplete)
2. Report columns: Member Name, Date Paid, Amount, Payment Mode, Receipt No, Assembly
3. Summary: Total amount, count of payments, average per member
4. Grouping options: by Member (subtotals per member), by Month (monthly totals), by Assembly
5. Month-over-month comparison: show current vs. previous period percentage change
6. Export Excel: includes subtotals per group, grand total row
7. Export PDF: portrait A4, summary at top, detail table below

---

## F6.3 — Offering Report

| Attribute | Value |
|-----------|-------|
| **ID** | F6.3 |
| **Effort** | Small |
| **Dependencies** | F2.2 |

**User Story:** As a Church Administrator, I want to generate an offering report for a date range so that I can track aggregate offerings.

**Acceptance Criteria:**
1. Filter: date_from, date_to (required), assembly
2. Report columns: Date, Amount Received, Assembly
3. Summary: Total offerings, weekly average, monthly trend
4. Chart: bar chart showing weekly offering totals
5. Export Excel + PDF

---

## F6.4 — Cell Group Activity Report

| Attribute | Value |
|-----------|-------|
| **ID** | F6.4 |
| **Effort** | Small |
| **Dependencies** | F3.3 |

**User Story:** As a Church Administrator, I want to see cell group activity metrics so that I can identify active and inactive groups.

**Acceptance Criteria:**
1. Filter: date range, assembly, cell_group (optional)
2. Report columns: Group Name, Leader, Area, Meeting Count, Total Attendance, Avg Attendance, New Believers, Visitors, Total Offering
3. Summary: total meetings, total attendance across all groups, top 5 groups by attendance
4. Highlight: groups with 0 meetings in filter period (inactive — red flag)
5. Export Excel + PDF

---

## F6.5 — Sunday Services Report

| Attribute | Value |
|-----------|-------|
| **ID** | F6.5 |
| **Effort** | Small |
| **Dependencies** | F7.1 |

**User Story:** As a Church Administrator, I want to see a summary of Sunday services including attendance and financial collection.

**Acceptance Criteria:**
1. Filter: date range, assembly, speaker (optional)
2. Report columns: Date, Speaker, Topic, Attendance, New Believers, Visitors, Tithes, Freewill Offering
3. Summary: average attendance, total new believers, total financial collection
4. Chart: attendance trend line over time
5. Export Excel + PDF

---

# MODULE 7: SUNDAY SERVICES

## F7.1 — Record Sunday Service

| Attribute | Value |
|-----------|-------|
| **ID** | F7.1 |
| **Effort** | Small |
| **Dependencies** | Speakers table, Audit |

**User Story:** As a Church Administrator, I want to record details of each Sunday service so that the church has a permanent record of services.

**Acceptance Criteria:**
1. Form fields: date (default today, required), speaker (autocomplete from speakers table), topic (text, max 300 chars), summary_of_topic (textarea, max 2000 chars), assembly (auto-set from session)
2. Numeric fields: new_believers (integer ≥ 0), visitors (integer ≥ 0), attendance (integer ≥ 0)
3. Financial fields: tithes (currency, ≥ 0), freewill_offering (currency, ≥ 0)
4. On save: audit log action = `service_recorded`
5. List view: date, speaker, topic, attendance (sortable, paginated)
6. Edit allowed within 7 days of service date; locked after

**Business Rules:**
- One service record per assembly per date (UNIQUE constraint)
- Speaker not required (can be blank for special services)
- Financial figures may not match individual tithe records (aggregate estimate vs. actual)

---

# FEATURE SUMMARY TABLE

| ID | Module | Feature | Effort | Priority |
|----|--------|---------|--------|----------|
| F1.1 | Members | View Member List | Small | P1 |
| F1.2 | Members | Add New Member | Medium | P1 |
| F1.3 | Members | Edit Member | Small | P1 |
| F1.4 | Members | Soft Delete Member | Small | P1 |
| F1.5 | Members | View Member Profile | Small | P1 |
| F1.6 | Members | Import Members (Bulk) | Large | P2 |
| F1.7 | Members | New Believer Onboarding | Medium | P1 |
| F2.1 | Finance | Record Tithe | Medium | P1 |
| F2.2 | Finance | Record Freewill Offering | Small | P1 |
| F2.3 | Finance | Create Pledge | Medium | P1 |
| F2.4 | Finance | Honour Pledge | Medium | P1 |
| F3.1 | Cell Groups | Manage Cell Groups | Small | P1 |
| F3.2 | Cell Groups | Assign Members | Small | P1 |
| F3.3 | Cell Groups | Record Activity | Small | P2 |
| F4.1 | SMS | Send Announcement | Medium | P1 |
| F4.2 | SMS | View SMS History | Small | P2 |
| F5.1 | Admin | User Management | Medium | P1 |
| F5.2 | Admin | Audit Log Viewer | Small | P2 |
| F5.3 | Admin | Dashboard | Medium | P1 |
| F5.4 | Admin | Data Subject Access (DSAR) | Medium | P1 |
| F5.5 | Admin | Right to Erasure | Medium | P1 |
| F6.1 | Reports | Member Report | Medium | P2 |
| F6.2 | Reports | Tithe Report | Medium | P2 |
| F6.3 | Reports | Offering Report | Small | P2 |
| F6.4 | Reports | Cell Group Activity Report | Small | P2 |
| F6.5 | Reports | Sunday Services Report | Small | P2 |
| F7.1 | Services | Record Sunday Service | Small | P2 |

**Total: 27 features** | **P1 = Sprint 1-3 (Core MVP, 18 features)** | **P2 = Sprint 4-6 (Feature Complete, 9 features)**
