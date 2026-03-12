# TC-19 — Overpayment Blocked

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/pledges/{id}/payments`. Overpayment returns 400.
>
> **Task**: Write a Playwright E2E test for **blocking overpayment** on a pledge.
>
> **Steps to test**:
> 1. Login as admin, create member and pledge (amount: 200.00) via API
> 2. Try to pay 300.00 (exceeds balance): `POST /api/v1/pledges/{id}/payments` with `{ amount: 300.00 }`
> 3. Assert 400 response with error message indicating overpayment
> 4. Assert pledge balance remains 200.00 (unchanged)
> 5. Try exact amount 200.00 → assert success, balance = 0, status "Honoured"
>
> **Expected result**: Payments exceeding the remaining balance are rejected. Exact amount succeeds.
