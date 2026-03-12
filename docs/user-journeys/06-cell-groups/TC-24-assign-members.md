# TC-24 — Assign Members to Cell Group

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/cell-groups/{id}/members`.
>
> **Task**: Write a Playwright E2E test for **assigning members to a cell group**.
>
> **Steps to test**:
> 1. Login as admin, create 3 members and 1 cell group via API
> 2. Assign 2 members: `POST /api/v1/cell-groups/{id}/members` with `{ member_ids: [id1, id2] }`
> 3. Assert 200 response
> 4. GET cell group detail → assert `members` array contains 2 entries
> 5. Assert member names match assigned members
> 6. Assign duplicate member → assert idempotent (no error, still 2 members)
>
> **Expected result**: Members assigned to group. Duplicates handled gracefully.
