# TC-42 — Export Audit Log CSV

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/audit-logs/export?format=csv&from=&to=`.
>
> **Task**: Write a Playwright E2E test for **exporting the audit log as CSV**.
>
> **Steps to test**:
> 1. Login as admin, perform 5 auditable actions to generate log entries
> 2. Export audit log: `GET /api/v1/audit-logs/export?format=csv`
> 3. Assert response content-type is `text/csv` or `application/csv`
> 4. Assert response body contains CSV headers: user, action, table, timestamp, ip_address
> 5. Assert at least 5 data rows present
> 6. Export with date filter → assert filtered results in CSV
> 7. Assert PII masking in exported data (sensitive fields masked)
>
> **Expected result**: Audit log exports as valid CSV with correct headers and PII masking.
