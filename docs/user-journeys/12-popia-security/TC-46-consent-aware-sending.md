# TC-46 — Consent-Aware SMS Sending

## Prompt for LLM

> **Context**: Braeside CMS. Members who revoked SMS consent are excluded from bulk SMS and tithe receipt SMS.
>
> **Task**: Write a Playwright E2E test for **consent-aware sending** (POPIA compliance).
>
> **Steps to test**:
> 1. Login as admin, create 3 members with phone numbers
> 2. Revoke SMS consent for member 2: `PUT /api/v1/members/{id2}/consents` with `{ sms: false }`
> 3. Send bulk announcement → assert recipient preview count = 2 (not 3)
> 4. Assert member 2 is excluded from SMS log
> 5. Record tithe for member 2 → assert NO receipt SMS sent
> 6. Record tithe for member 1 → assert receipt SMS sent (in SMS log)
>
> **Expected result**: Members without SMS consent are excluded from all SMS communications.
