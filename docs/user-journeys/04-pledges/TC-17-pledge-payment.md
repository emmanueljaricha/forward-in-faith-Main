# TC-17 — Make Pledge Payment

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/pledges/{id}/payments`.
>
> **Task**: Write a Playwright E2E test for **making a pledge payment** (partial honour).
>
> **Steps to test**:
> 1. Login as admin, create member and pledge (amount: 1000.00) via API
> 2. Make a payment: `POST /api/v1/pledges/{id}/payments` with `{ amount: 400.00, payment_mode: "EFT" }`
> 3. Assert 200 response, balance = 600.00, status still "Open"
> 4. GET pledge detail → assert payment listed, running balance correct
> 5. Make another payment of 300.00
> 6. Assert balance = 300.00, status still "Open"
>
> **Expected result**: Pledge balance decreases with each payment. Status stays "Open" until fully paid.
