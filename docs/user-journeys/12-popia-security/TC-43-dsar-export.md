# TC-43 — DSAR Export (Data Subject Access Request)

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/popia/dsar/{memberId}`. Returns 202 (async job queues ZIP generation). Rate limited: 5/day/admin.
>
> **Task**: Write a Playwright E2E test for **DSAR export** (POPIA right of access).
>
> **Steps to test**:
> 1. Login as admin, create member with tithes and pledges via API
> 2. Request DSAR: `POST /api/v1/popia/dsar/{memberId}`
> 3. Assert 202 response with job ID / download URL placeholder
> 4. Assert audit log entry for DSAR request
> 5. Request same DSAR again → assert idempotent (no duplicate job)
> 6. Test rate limit: make 6 DSAR requests → assert 6th returns 429
>
> **Expected result**: DSAR queued asynchronously. Rate limited to 5/day. Audit logged.
