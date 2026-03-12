# TC-45 — Consent Management

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/members/{id}/consents`, `PUT /api/v1/members/{id}/consents`.
>
> **Task**: Write a Playwright E2E test for **viewing and managing member consents**.
>
> **Steps to test**:
> 1. Login as admin, create member via API
> 2. GET consents: `GET /api/v1/members/{id}/consents`
> 3. Assert default consents created (sms: true, email: true, data_processing: true from registration)
> 4. Toggle SMS consent off: `PUT /api/v1/members/{id}/consents` with `{ sms: false }`
> 5. Assert 200, SMS consent now false
> 6. GET consents again → assert sms: false, others unchanged
> 7. Toggle SMS consent back on → assert success
>
> **Expected result**: Consent toggles individually. Defaults set on registration.
