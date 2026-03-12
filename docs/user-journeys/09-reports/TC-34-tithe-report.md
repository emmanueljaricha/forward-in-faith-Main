# TC-34 — Tithe Report

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/reports/tithes?from=&to=&group_by=month|member`.
>
> **Task**: Write a Playwright E2E test for **generating a tithe report**.
>
> **Steps to test**:
> 1. Login as admin, create 2 members, record tithes across 3 months
> 2. GET tithe report grouped by month → assert monthly totals correct
> 3. GET tithe report grouped by member → assert per-member totals correct
> 4. Request PDF export → assert PDF downloaded
> 5. Request Excel export → assert XLSX downloaded
>
> **Expected result**: Tithe report supports grouping by month/member with correct totals. Exports work.
