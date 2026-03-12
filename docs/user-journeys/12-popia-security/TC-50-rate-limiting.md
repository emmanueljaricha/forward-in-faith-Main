# TC-50 — Login Rate Limiting

## Prompt for LLM

> **Context**: Braeside CMS. Login: 5 attempts/15min. DSAR: 5 requests/day/admin.
>
> **Task**: Write a Playwright E2E test for **rate limiting on sensitive endpoints**.
>
> **Steps to test**:
> 1. **Login rate limit**: Make 5 failed login attempts via API → assert each returns 401
> 2. 6th attempt (even with correct password) → assert 423 "Account locked"
> 3. Assert response includes retry-after timing
> 4. **DSAR rate limit**: Login as admin, make 5 DSAR requests → assert each returns 202
> 5. 6th DSAR request → assert 429 "Too many requests"
>
> **Expected result**: Login locked after 5 failures. DSAR capped at 5/day.
