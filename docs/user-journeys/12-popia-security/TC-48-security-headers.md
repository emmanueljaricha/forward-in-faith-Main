# TC-48 — Security Headers

## Prompt for LLM

> **Context**: Braeside CMS. SecurityHeaders middleware adds X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy, Permissions-Policy, and HSTS (production).
>
> **Task**: Write a Playwright E2E test for **verifying security headers** on all responses.
>
> **Steps to test**:
> 1. Make a GET request to `/login` (unauthenticated page)
> 2. Assert response headers contain:
>    - `X-Content-Type-Options: nosniff`
>    - `X-Frame-Options: DENY`
>    - `X-XSS-Protection: 1; mode=block`
>    - `Referrer-Policy: strict-origin-when-cross-origin`
>    - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
> 3. Make a GET request to an API endpoint (authenticated) → assert same headers present
> 4. Assert no `X-Powered-By` header leaking server info
>
> **Expected result**: All security headers present on every response. No server info leaked.
