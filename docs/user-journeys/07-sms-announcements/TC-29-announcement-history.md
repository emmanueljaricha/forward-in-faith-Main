# TC-29 — View Announcement History & Delivery Status

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/announcements`, `GET /api/v1/announcements/{id}` (per-recipient status).
>
> **Task**: Write a Playwright E2E test for **viewing announcement history and per-recipient delivery tracking**.
>
> **Steps to test**:
> 1. Login as admin, send an announcement via API
> 2. GET announcements list → assert new announcement visible with timestamp, message preview, recipient count
> 3. GET announcement detail by ID → assert per-recipient SMS log entries
> 4. Assert each recipient entry shows: phone number, delivery status (queued/sent/delivered/failed)
> 5. Assert pagination if many recipients
>
> **Expected result**: Announcement history shows message + recipient count. Detail view shows per-recipient delivery status.
