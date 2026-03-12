# TC-33 — Member Report

## Prompt for LLM

> **Context**: Braeside CMS. Report page: `/reports`. API: `GET /api/v1/reports/members?from=&to=&format=json|pdf|excel`.
>
> **Task**: Write a Playwright E2E test for **generating a member report**.
>
> **Steps to test**:
> 1. Login as admin, create 5 members via API
> 2. Navigate to `/reports` → select "Member Report"
> 3. Set date range (from 30 days ago to today)
> 4. Submit → assert JSON response contains member data with aggregations
> 5. Request PDF format → assert response content-type `application/pdf`, non-empty body
> 6. Request Excel format → assert response content-type for xlsx, non-empty body
>
> **Expected result**: Member report returns data in JSON, downloadable as PDF and Excel.
