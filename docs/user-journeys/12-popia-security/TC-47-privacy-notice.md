# TC-47 — Privacy Notice on Registration

## Prompt for LLM

> **Context**: Braeside CMS. Member form `/members/new` requires POPIA consent checkbox.
>
> **Task**: Write a Playwright E2E test for **privacy notice and consent on member registration**.
>
> **Steps to test**:
> 1. Login as admin, navigate to `/members/new`
> 2. Assert consent/privacy checkbox is present with POPIA notice text
> 3. Fill in all required fields BUT leave consent checkbox unchecked
> 4. Submit → assert validation error requiring consent
> 5. Check the consent checkbox → submit → assert success
> 6. GET newly created member's consents → assert `data_processing: true` auto-created
>
> **Expected result**: Consent required at registration. Auto-creates consent records on member creation.
