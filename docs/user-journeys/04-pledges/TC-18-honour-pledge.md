# TC-18 — Honour Pledge (Full Payment)

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/pledges/{id}/payments`. Auto-honour when balance = 0.
>
> **Task**: Write a Playwright E2E test for **honouring a pledge** by paying the full remaining balance.
>
> **Steps to test**:
> 1. Login as admin, create member and pledge (amount: 500.00) via API
> 2. Make partial payment of 200.00 → assert balance = 300.00, status "Open"
> 3. Make final payment of 300.00 → assert balance = 0.00
> 4. Assert pledge status is now "Honoured" (auto-set)
> 5. GET pledge detail → assert `honoured_at` timestamp is set
> 6. Navigate to `/pledges` in UI → filter by "Honoured" → assert pledge visible
>
> **Expected result**: Pledge auto-transitions to "Honoured" when balance reaches zero.
