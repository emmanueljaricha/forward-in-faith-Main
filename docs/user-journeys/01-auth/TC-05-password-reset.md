# TC-05 — Password Reset (Forgot Password)

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18. API endpoints: `POST /api/v1/auth/forgot-password`, `POST /api/v1/auth/reset-password`.
>
> **Task**: Write a Playwright E2E test for the **forgot/reset password** journey.
>
> **Steps to test**:
> 1. Call `POST /api/v1/auth/forgot-password` with `{ email: "admin@braeside.org" }`
> 2. Assert 200 response with generic message (doesn't reveal if email exists)
> 3. Call with non-existent email — assert same 200 response (no information leakage)
> 4. For the reset flow, use a known token (requires test setup or database query for `password_reset_tokens` table)
> 5. Call `POST /api/v1/auth/reset-password` with valid token, email, and new password
> 6. Assert password reset success
>
> **Expected result**: Forgot password always returns 200 (security). Reset with valid token works.
>
> **Notes**: Reset token retrieval may require direct DB access in test setup.
