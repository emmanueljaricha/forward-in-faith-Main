# TC-25 — Remove Member from Cell Group

## Prompt for LLM

> **Context**: Braeside CMS. API: `DELETE /api/v1/cell-groups/{id}/members/{memberId}`.
>
> **Task**: Write a Playwright E2E test for **removing a member from a cell group**.
>
> **Steps to test**:
> 1. Login as admin, create cell group with 2 assigned members via API
> 2. Remove member 1: `DELETE /api/v1/cell-groups/{id}/members/{memberId}`
> 3. Assert 200 response
> 4. GET cell group detail → assert only 1 member remains
> 5. Assert removed member is NOT in the members list
>
> **Expected result**: Member unlinked from group. Group and member both still exist.
