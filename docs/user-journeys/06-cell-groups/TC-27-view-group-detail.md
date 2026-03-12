# TC-27 — View Cell Group Detail

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/cell-groups/{id}`. Shows members + latest activities.
>
> **Task**: Write a Playwright E2E test for **viewing cell group detail page**.
>
> **Steps to test**:
> 1. Login as admin, create cell group, assign 3 members, record 2 activities
> 2. GET cell group detail: `GET /api/v1/cell-groups/{id}`
> 3. Assert response contains: group name, leader, area, member count = 3
> 4. Assert `members` array has 3 entries with member names
> 5. Assert `activities` array has 2 entries (most recent first)
> 6. Assert latest 10 activities limit (create 12, verify only 10 returned)
>
> **Expected result**: Cell group detail shows members and recent activities (capped at 10).
