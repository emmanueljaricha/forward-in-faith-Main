# TC-16 — Create Pledge

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/pledges`. SMS sent on pledge creation.
>
> **Task**: Write a Playwright E2E test for **creating a pledge** and verifying SMS is triggered.
>
> **Steps to test**:
> 1. Login as admin, create a test member with cell number via API
> 2. Navigate to `/pledges` (or use API directly)
> 3. Create pledge: `POST /api/v1/pledges` with `{ member_id, amount: 1000.00, purpose: "Building Fund", due_date: "2026-12-31" }`
> 4. Assert 201 response with pledge ID, status "Open", balance = 1000.00
> 5. Assert SMS log entry created (check `sms_logs` table or `storage/logs/laravel.log` for LogProvider)
> 6. Navigate to `/pledges` in UI → assert new pledge visible with "Open" status
>
> **Expected result**: Pledge created with "Open" status. SMS notification sent.
