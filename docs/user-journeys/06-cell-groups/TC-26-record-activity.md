# TC-26 — Record Cell Group Activity

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/cell-groups/{id}/activities`.
>
> **Task**: Write a Playwright E2E test for **recording a cell group activity**.
>
> **Steps to test**:
> 1. Login as admin, create cell group via API
> 2. Record activity: `POST /api/v1/cell-groups/{id}/activities` with `{ date: "2026-03-05", theme: "Prayer & Worship", attendance: 15, new_believers: 2, offering: 150.00 }`
> 3. Assert 201 response with activity ID
> 4. GET activities list: `GET /api/v1/cell-groups/{id}/activities`
> 5. Assert activity visible with correct theme, attendance, new believers count
>
> **Expected result**: Activity recorded with all fields. Visible in group's activity history.
