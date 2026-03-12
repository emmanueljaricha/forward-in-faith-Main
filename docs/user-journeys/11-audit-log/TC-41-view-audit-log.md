# TC-41 — View Audit Log

## Prompt for LLM

> **Context**: Braeside CMS. Audit log page: `/admin/audit-log`. API: `GET /api/v1/audit-logs?user=&table=&action=&from=&to=`.
>
> **Task**: Write a Playwright E2E test for **viewing and filtering the audit log**.
>
> **Steps to test**:
> 1. Login as admin, perform several auditable actions: create member, record tithe, update member
> 2. Navigate to `/admin/audit-log`
> 3. Assert AuditLog page renders with filterable table
> 4. Assert recent actions visible: "create", "update" on tables "people_info", "tithing"
> 5. Filter by table "people_info" → assert only member-related logs shown
> 6. Filter by action "create" → assert only create entries shown
> 7. Filter by date range → assert results within range
> 8. Filter by user → assert only admin's actions shown
>
> **Expected result**: Audit log shows all CRUD operations. Filters work across date/user/table/action.
