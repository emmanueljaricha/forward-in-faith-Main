# TC-04 — Password Change

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`. Admin: `admin` / `Password1!`. API endpoint: `PUT /api/v1/auth/change-password`.
>
> **Task**: Write a Playwright E2E test for the **password change** journey.
>
> **Steps to test**:
> 1. Login as `admin` / `Password1!` via API, store token
> 2. Call `PUT /api/v1/auth/change-password` with `{ current_password: "Password1!", new_password: "NewPass2@", new_password_confirmation: "NewPass2@" }`
> 3. Assert 200 success response
> 4. Attempt login with OLD password `Password1!` — assert 401
> 5. Attempt login with NEW password `NewPass2@` — assert success
> 6. **Teardown**: Change password back to `Password1!` to avoid breaking other tests
>
> **Expected result**: Old password rejected, new password accepted.
>
> **Edge cases**:
> - Wrong current password → 401 "Current password is incorrect"
> - Weak new password (no symbols) → 422 validation error
