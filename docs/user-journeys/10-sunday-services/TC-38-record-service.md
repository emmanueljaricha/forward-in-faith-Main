# TC-38 — Record Sunday Service

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/sunday-services`. One service per date per assembly.
>
> **Task**: Write a Playwright E2E test for **recording a Sunday service**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Record service: `POST /api/v1/sunday-services` with `{ date: "2026-03-08", speaker: "Pastor Moyo", topic: "Grace & Faith", attendance: 250, tithe_total: 15000.00, offering_total: 5000.00 }`
> 3. Assert 201 response with service ID
> 4. GET service detail → assert all fields match
> 5. GET services list → assert new service visible
>
> **Expected result**: Sunday service recorded with all fields. Assembly-scoped.
