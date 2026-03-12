# TC-31 — Dashboard KPIs and Charts

## Prompt for LLM

> **Context**: Braeside CMS. Dashboard page: `/dashboard`. API: `GET /api/v1/dashboard/stats`, `GET /api/v1/dashboard/member-growth`, `GET /api/v1/dashboard/tithe-trend`.
>
> **Task**: Write a Playwright E2E test for **viewing the dashboard** with KPI cards and charts.
>
> **Steps to test**:
> 1. Login as admin, seed data: 10 members, 5 tithes, 3 offerings, 2 cell groups, 1 pending pledge
> 2. Navigate to `/dashboard`
> 3. Assert 6 KPI cards rendered with non-zero values: Total Members, New Members (this month), Monthly Tithes, Monthly Offerings, Active Cell Groups, Pending Pledges
> 4. Assert member growth chart visible (bar/line chart with 12-month data)
> 5. Assert tithe trend chart visible (12-month data)
> 6. Verify KPIs match expected values from seeded data
>
> **Expected result**: Dashboard shows accurate KPIs and rendered charts. Data is assembly-scoped.
