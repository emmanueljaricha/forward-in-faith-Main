# TC-14 — Browse Tithes

## Prompt for LLM

> **Context**: Braeside CMS. Tithe list page: `/tithes`. API: `GET /api/v1/tithes`.
>
> **Task**: Write a Playwright E2E test for **browsing and filtering tithes**.
>
> **Steps to test**:
> 1. Login as admin, create member and record 3 tithes via API (different dates and amounts)
> 2. Navigate to `/tithes`
> 3. Assert TitheList renders with DataTable showing columns: Date, Member, Amount, Receipt, Payment Mode
> 4. Set date range filter (start date = first tithe date, end date = last)
> 5. Assert all 3 tithes visible
> 6. Narrow date range to include only 1 tithe
> 7. Assert only 1 row visible
> 8. Search by member name → assert results filtered correctly
>
> **Expected result**: Tithe list filtered by date range and member search.
