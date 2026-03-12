# TC-09 — View Member Profile

## Prompt for LLM

> **Context**: Braeside CMS. Base URL: `http://127.0.0.1:8000`. Profile page: `/members/{id}`. API: `GET /api/v1/members/{id}`.
>
> **Task**: Write a Playwright E2E test for **viewing a member profile** with tabs and financial KPIs.
>
> **Steps to test**:
> 1. Login as admin
> 2. Create a test member via API, record a tithe and a pledge for that member
> 3. Navigate to `/members/{id}`
> 4. Assert MemberProfile page renders with member name, contact info
> 5. Assert tab navigation exists: Details, Tithes, Pledges (or similar)
> 6. Assert financial KPI cards visible: total tithes, open pledges
> 7. Click "Tithes" tab → assert recent tithes listed
> 8. Click "Pledges" tab → assert pledges listed with status
>
> **Expected result**: Profile shows details + tabbed financial data with calculated KPIs.
