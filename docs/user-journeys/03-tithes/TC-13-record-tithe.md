# TC-13 — Record Tithe

## Prompt for LLM

> **Context**: Braeside CMS. Base URL: `http://127.0.0.1:8000`. Tithe form: `/tithes/new`. API: `POST /api/v1/tithes`.
>
> **Task**: Write a Playwright E2E test for **recording a tithe**.
>
> **Steps to test**:
> 1. Login as admin, create a test member via API
> 2. Navigate to `/tithes/new`
> 3. Assert TitheForm renders with member autocomplete, amount, payment mode, date fields
> 4. Type member name in autocomplete → assert dropdown suggestions appear → select member
> 5. Enter amount: `500.00`
> 6. Select payment mode: "Cash"
> 7. Submit the form
> 8. Assert success view shows: receipt number (non-empty), member name, amount
> 9. Assert receipt number follows pattern (e.g., `RCP-XXXXX`)
>
> **Expected result**: Tithe recorded with auto-generated unique receipt number.
