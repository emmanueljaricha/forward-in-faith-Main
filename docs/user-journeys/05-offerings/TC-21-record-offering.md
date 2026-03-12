# TC-21 — Record Offering

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/offerings`. Freewill (general) offerings not tied to a specific member.
>
> **Task**: Write a Playwright E2E test for **recording a freewill offering**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Record offering via API: `POST /api/v1/offerings` with `{ amount: 2500.00, offering_date: "2026-03-01", type: "Freewill", payment_mode: "Cash" }`
> 3. Assert 201 response with offering ID
> 4. GET offerings list → assert new offering visible with correct amount and date
>
> **Expected result**: Offering recorded and assembly-scoped. Appears in offerings list.
