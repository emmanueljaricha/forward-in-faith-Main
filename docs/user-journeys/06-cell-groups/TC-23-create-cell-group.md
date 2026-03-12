# TC-23 — Create Cell Group

## Prompt for LLM

> **Context**: Braeside CMS. Cell group list page: `/cell-groups`. API: `POST /api/v1/cell-groups`.
>
> **Task**: Write a Playwright E2E test for **creating a cell group**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Create cell group via API: `POST /api/v1/cell-groups` with `{ name: "Zone 1 Youth", leader_name: "John Doe", area: "Zone 1", meeting_day: "Wednesday" }`
> 3. Assert 201 response with cell group ID
> 4. Navigate to `/cell-groups` in UI
> 5. Assert "Zone 1 Youth" card visible with leader name and area
>
> **Expected result**: Cell group created and visible in card layout.
