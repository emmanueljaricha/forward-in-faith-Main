# Sprint 5 — Announcements, Dashboard & Onboarding (11 Stories)

SDS Part 1 F4.1–F4.2, F5.3, F1.7 | SDS Part 3 Groups 7, 9, 12, 13

**Pre-requisites:** Sprint 4 complete (SmsService, all financial features).

---

## S5.1 — Send SMS Announcement (Bulk)

### Task
Implement POST `/api/v1/announcements` for bulk SMS.

### Instructions
1. Create `app/Http/Controllers/Api/V1/AnnouncementController.php`.
2. Create `app/Models/Announcement.php`, `app/Models/AnnouncementSmsLog.php`.
3. Create `app/Services/AnnouncementService.php` → `sendAnnouncement(data, user)`.
4. Create `app/Jobs/SendBulkSms.php`:
   - Query members WHERE church_title IN targets AND assembly_id IN targets AND cell IS NOT NULL AND deleted_at IS NULL.
   - Check consent: skip members where `consents.type='sms'` has `revoked_at IS NOT NULL`.
   - For each recipient: insert `announcement_sms_log` (status='queued'), send SMS via SmsService, update status.
   - Rate limit: max 100 sends/min, batch in chunks of 10.
5. Announcement record: total_recipients, total_sent, total_failed (updated as job progresses).
6. Character limit: 480 chars max (3 concatenated SMS).

### Acceptance Criteria
- [ ] Announcement created and queued (202 response)
- [ ] Per-recipient tracking in announcement_sms_log
- [ ] Consent-revoked members skipped
- [ ] Delivery status updated per recipient
- [ ] Individual failures don't stop batch

---

## S5.2 — Preview Announcement Recipients

### Task
POST `/api/v1/announcements/preview`.

### Instructions
Accept `{ target_church_titles: [], target_assembly_ids: [] }`. Return `{ estimated_recipients: N }` — count of matching members with valid cell and active SMS consent. No SMS sent.

### Acceptance Criteria
- [ ] Returns accurate count
- [ ] Excludes deleted members and revoked consents

---

## S5.3 — View Announcement History

### Task
GET `/api/v1/announcements` (list) and GET `/api/v1/announcements/{id}` (detail).

### Instructions
1. List: date, message (truncated), posted_by, total_recipients, total_sent, total_failed.
2. Detail: full message, delivery breakdown, link to per-recipient status list.
3. GET `/api/v1/announcements/{id}` includes `sms_log: [{ member_name, phone, status, sent_at }]`.

### Acceptance Criteria
- [ ] History shows all past announcements
- [ ] Detail shows per-recipient delivery status

---

## S5.4 — SMS Delivery Tracking

### Task
Track per-recipient SMS delivery status in announcement_sms_log.

### Instructions
Already built into S5.1 job. This story focuses on the admin view:
1. GET `/api/v1/announcements/{id}` returns aggregated stats: queued, sent, delivered, failed counts.
2. Failed reasons stored in `failed_reason` column.
3. Admin can re-send failed messages (POST `/api/v1/announcements/{id}/retry-failed`).

### Acceptance Criteria
- [ ] Per-recipient status queryable
- [ ] Retry sends only to failed recipients

---

## S5.5 — SMS Webhook (Delivery Reports)

### Task
Implement POST `/api/v1/webhooks/sms/delivery-report`.

### Instructions
1. Auth via `X-Webhook-Secret` header (shared secret in .env: `SMS_WEBHOOK_SECRET`).
2. Accept Clickatell DLR format: `{ messageId, status, statusCode, timestamp }`.
3. Find `announcement_sms_log` by `provider_msg_id = messageId`.
4. Update: status → 'delivered' or 'failed', set delivered_at or failed_reason.

### Acceptance Criteria
- [ ] Webhook updates delivery status
- [ ] Invalid secret → 401
- [ ] Unknown messageId → 404 (logged, not error)

---

## S5.6 — Dashboard: KPI Cards

### Task
Implement GET `/api/v1/dashboard/stats`.

### Instructions
1. Create `app/Http/Controllers/Api/V1/DashboardController.php`.
2. Return:
   - total_members (active, in assembly scope)
   - new_members_this_month (created_at this month)
   - total_tithes_this_month (SUM amount WHERE date_paid this month)
   - total_offerings_this_month
   - active_cell_groups (not soft-deleted)
   - pending_pledges (status='Open')
3. Cache result for 5 minutes (invalidate on relevant writes).

### Acceptance Criteria
- [ ] All 6 KPIs return correct values
- [ ] Data scoped by assembly for non-admin
- [ ] Cached for performance

---

## S5.7 — Dashboard: Member Growth Chart + S5.8 — Tithe Trend Chart

### Task
Implement GET `/api/v1/dashboard/member-growth` and GET `/api/v1/dashboard/tithe-trend`.

### Instructions
1. Member growth: 12-month data, `[{ month: "2026-01", new_members: 12, total_members: 452 }]`. Query: COUNT by join_date month.
2. Tithe trend: 12-month data, `[{ month: "2026-01", total: 45250.00, count: 87 }]`. Query: SUM/COUNT by date_paid month.
3. Assembly scoped.

### Acceptance Criteria
- [ ] Returns 12 months of data
- [ ] Correct aggregations
- [ ] Assembly scoped

---

## S5.9 — New Believer Onboarding Workflow

### Task
Implement the 30-day scheduled messaging workflow for new believers.

### Instructions
1. Create `app/Jobs/SendWelcomeMessage.php` (immediate: welcome SMS + email).
2. Create `app/Jobs/SendOnboardingMessage.php` (scheduled: Day 3, 7, 14, 30).
3. When member created with `membership_type='New Believer'`:
   - Dispatch immediate welcome job
   - Dispatch delayed jobs: `SendOnboardingMessage::dispatch($member, 'day3')->delay(now()->addDays(3))` etc.
4. Day 7 message includes cell group invitation.
5. If member opts out (SMS consent revoked): cancel pending jobs.
6. If member deleted: cancel pending jobs.
7. Use `sms_templates` table for message content.

### Acceptance Criteria
- [ ] Welcome message sent immediately on creation
- [ ] Scheduled messages dispatched with correct delays
- [ ] Consent revocation cancels pending jobs
- [ ] Member deletion cancels pending jobs

---

## S5.10 — Announcement Page (React)

### Instructions
1. `resources/js/pages/Announcements/AnnouncementSend.jsx`:
   - Textarea for message (character counter: 160/320/480)
   - Multi-select for church titles (checkboxes)
   - Multi-select for assemblies
   - Preview button: shows estimated recipient count
   - Send button with confirmation dialog
2. `resources/js/pages/Announcements/AnnouncementHistory.jsx`:
   - Table: Date, Message preview, Recipients, Sent, Failed
   - Click → detail page with per-recipient status

---

## S5.11 — Dashboard Page (React)

### Instructions
1. `resources/js/pages/Dashboard.jsx`:
   - 6 KPI cards (total members, new this month, tithes, offerings, cell groups, pledges)
   - Member growth line chart (Chart.js or Recharts)
   - Tithe trend bar chart
   - Quick action buttons: Add Member, Record Tithe, Send SMS
2. Responsive grid layout (2 cols desktop, 1 col mobile)
