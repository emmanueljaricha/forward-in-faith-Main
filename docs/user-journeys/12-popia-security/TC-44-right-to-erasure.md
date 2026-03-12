# TC-44 — Right to Erasure (Anonymization)

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/popia/erasure/{memberId}`. Requires re-authentication. Irreversible. PII anonymized, financial amounts preserved.
>
> **Task**: Write a Playwright E2E test for **Right to Erasure** (POPIA right to be forgotten).
>
> **Steps to test**:
> 1. Login as admin, create member "Jane Doe" (jane@test.com, +27791234567) with tithes
> 2. Request erasure WITHOUT re-auth password → assert 401 or 422
> 3. Request erasure WITH re-auth: `POST /api/v1/popia/erasure/{memberId}` with `{ password: "Password1!" }`
> 4. Assert 200 success
> 5. GET member by ID → assert PII anonymized: name = "ANONYMIZED", email = null/masked, phone = null/masked
> 6. Get member's tithes → assert financial amounts PRESERVED (amount still 500.00)
> 7. Assert operation is IRREVERSIBLE: try to update anonymized member → assert 403 or error
> 8. Assert audit log entry for erasure action
>
> **Expected result**: PII removed. Financial data preserved. Irreversible. Requires admin password.
