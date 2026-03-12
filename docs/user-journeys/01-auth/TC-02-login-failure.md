# TC-02 — Login Failure (Invalid Credentials)

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`.
>
> **Task**: Write a Playwright E2E test for **failed login with invalid credentials**.
>
> **Steps to test**:
> 1. Navigate to `/login`
> 2. Enter username `admin` and password `wrongpassword`
> 3. Click "Sign In"
> 4. Assert error message appears: "Invalid credentials"
> 5. Assert user remains on `/login` (no redirect)
> 6. Assert `localStorage` does NOT contain `auth_token`
> 7. Assert form fields are still visible and editable
>
> **Expected result**: Error message shown, user stays on login page, no token stored.
