# TC-20 — Browse Pledges

## Prompt for LLM

> **Context**: Braeside CMS. Pledge list page: `/pledges`. API: `GET /api/v1/pledges`.
>
> **Task**: Write a Playwright E2E test for **browsing and filtering pledges**.
>
> **Steps to test**:
> 1. Login as admin, create 3 pledges via API: 2 "Open" and 1 "Honoured" (fully paid)
> 2. Navigate to `/pledges`
> 3. Assert PledgeList renders with columns: Member, Amount, Balance, Status, Due Date
> 4. Filter by status "Open" → assert 2 results
> 5. Filter by status "Honoured" → assert 1 result
> 6. Search by member name → assert correct pledge shown
> 7. Verify balance column shows correct remaining amounts
>
> **Expected result**: Pledge list filters by status and member correctly. Balance amounts accurate.
