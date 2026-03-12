# TC-37 — Sunday Service Report

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/reports/sunday-services?from=&to=`.
>
> **Task**: Write a Playwright E2E test for **generating a Sunday service report**.
>
> **Steps to test**:
> 1. Login as admin, record 4 Sunday services via API with speaker, attendance, tithe, offering
> 2. GET sunday service report for date range
> 3. Assert each service entry shows: date, speaker, topic, attendance, tithe total, offering total
> 4. Assert summary aggregates: total attendance, average attendance, total tithes, total offerings
> 5. Request PDF → assert valid PDF
>
> **Expected result**: Sunday service report with per-service and aggregate stats. PDF downloadable.
