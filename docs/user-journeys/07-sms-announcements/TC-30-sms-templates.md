# TC-30 — SMS Template Management

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/sms-templates`, `PUT /api/v1/sms-templates/{id}`, `GET /api/v1/sms-templates/{id}/preview`.
>
> **Task**: Write a Playwright E2E test for **SMS template CRUD and preview**.
>
> **Steps to test**:
> 1. Login as admin
> 2. GET templates list → assert seeded templates exist (tithe_receipt, pledge_created, etc.)
> 3. GET a template by ID → assert fields: name, body (with `{{variables}}`)
> 4. Update template body: `PUT /api/v1/sms-templates/{id}` with modified text
> 5. Assert 200, template updated
> 6. Preview template: `GET /api/v1/sms-templates/{id}/preview` → assert variables replaced with sample data
> 7. Assert preview output is a concrete message (no `{{variable}}` placeholders)
>
> **Expected result**: Templates editable and previewable with variable substitution.
