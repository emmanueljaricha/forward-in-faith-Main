# TC-03 — Account Lockout After 5 Failed Attempts

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`. Rate limiting: 5 attempts per 15 minutes.
>
> **Task**: Write a Playwright E2E test for **account lockout** after 5 failed login attempts.
>
> **Steps to test**:
> 1. Navigate to `/login`
> 2. Submit login with username `admin` and wrong password — repeat 5 times
> 3. On the 6th attempt with the CORRECT password `Password1!`, assert response is 423 and message contains "Account locked"
> 4. Assert user cannot login even with correct credentials while locked
>
> **Expected result**: After 5 failures, even valid credentials return a lockout error with remaining time.
>
> **Notes**: May need to use API calls directly (`POST /api/v1/auth/login`) to speed up the 5 attempts, then test the 6th via UI.
