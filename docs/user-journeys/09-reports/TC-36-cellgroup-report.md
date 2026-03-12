# TC-36 — Cell Group Report

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/reports/cell-groups?from=&to=`.
>
> **Task**: Write a Playwright E2E test for **generating a cell group report**.
>
> **Steps to test**:
> 1. Login as admin, create 2 cell groups, assign members, record activities with attendance/new believers
> 2. GET cell group report with date range
> 3. Assert per-group breakdown: group name, total meetings, total/avg attendance, total new believers
> 4. Assert aggregate totals across all groups
> 5. Request Excel → assert XLSX response
>
> **Expected result**: Cell group report shows per-group and aggregate statistics.
