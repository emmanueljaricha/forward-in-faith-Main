# TC-35 — Offering Report

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/reports/offerings?from=&to=`.
>
> **Task**: Write a Playwright E2E test for **generating an offering report**.
>
> **Steps to test**:
> 1. Login as admin, record 5 offerings across different dates via API
> 2. GET offering report with date range covering all 5
> 3. Assert summary total matches sum of all offerings
> 4. Assert individual entries listed with date and amount
> 5. Request PDF → assert valid PDF response
>
> **Expected result**: Offering report shows summary + line items. PDF export works.
