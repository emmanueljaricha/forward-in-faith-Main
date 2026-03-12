# TC-15 — Tithe Receipt

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/tithes` returns receipt number. `GET /api/v1/tithes/{id}` returns tithe detail with receipt.
>
> **Task**: Write a Playwright E2E test for **tithe receipt generation**.
>
> **Steps to test**:
> 1. Login as admin, create member via API
> 2. Record a tithe via API: `POST /api/v1/tithes` with amount 750.00
> 3. Assert response contains `receipt_number` field (non-null, non-empty)
> 4. Record a second tithe for the same member
> 5. Assert second receipt number is DIFFERENT from first (uniqueness)
> 6. `GET /api/v1/tithes/{id}` — assert tithe detail includes receipt_number, member info, amount
> 7. Navigate to `/tithes` in UI → assert receipt numbers visible in table
>
> **Expected result**: Each tithe gets a unique receipt number. Receipts are atomic (no duplicates even under concurrent writes).
