# TC-01 — Login Success

## Prompt for LLM

> **Context**: Braeside Church Management System. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`. Test admin credentials: username `admin`, password `Password1!`.
>
> **Task**: Write a Playwright E2E test (TypeScript) for the **successful login** journey.
>
> **Steps to test**:
> 1. Navigate to `/login`
> 2. Assert the login page renders: "Braeside" branding, username field (`#username`), password field (`#password`), "Sign In" button visible
> 3. Enter username `admin` and password `Password1!`
> 4. Click "Sign In"
> 5. Assert redirect to `/dashboard`
> 6. Assert dashboard renders: at least one KPI card visible (text "Total Members" present)
> 7. Assert `localStorage` contains `auth_token` (non-empty string)
>
> **Expected result**: User lands on dashboard with KPI cards. Token stored in localStorage.
>
> **Edge cases to cover**:
> - Verify the login card has a glassmorphism/gradient background
> - Verify "Forward in Faith Ministries" footer text is present
