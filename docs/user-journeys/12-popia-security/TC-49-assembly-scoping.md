# TC-49 — Assembly Scoping (Data Isolation)

## Prompt for LLM

> **Context**: Braeside CMS. Non-admin users see only their assembly's data. AssemblyScope middleware auto-filters queries.
>
> **Task**: Write a Playwright E2E test for **assembly-based data scoping**.
>
> **Steps to test**:
> 1. Login as admin → create 2 assemblies, 2 users (one per assembly), 2 members (one per assembly)
> 2. Login as user A (assembly 1) → GET members → assert only assembly 1 members returned
> 3. Assert assembly 2 members NOT visible
> 4. Try to GET assembly 2 member by ID → assert 404 (scoped out)
> 5. Login as user B (assembly 2) → GET members → assert only assembly 2 members
> 6. Login as admin → GET members → assert ALL members visible (admin bypasses scope)
>
> **Expected result**: Non-admin users see only their assembly's data. Admin sees all data.
