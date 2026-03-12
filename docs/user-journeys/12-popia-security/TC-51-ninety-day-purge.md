# TC-51 — 90-Day Purge (Hard Delete Scheduler)

## Prompt for LLM

> **Context**: Braeside CMS. Artisan command: `php artisan members:purge`. Hard deletes soft-deleted members past 90-day retention. Financial records preserved.
>
> **Task**: Write a Playwright E2E test (or integration test) for the **90-day purge scheduler**.
>
> **Steps to test**:
> 1. Login as admin, create member, record a tithe for that member
> 2. Soft-delete the member via API
> 3. Insert a `deletion_schedules` record with `scheduled_for` = 91 days ago (simulating expired retention)
> 4. Run `php artisan members:purge --dry-run` → assert output lists the member without deleting
> 5. Run `php artisan members:purge` → assert member hard-deleted from `people_info`
> 6. Assert tithe record STILL EXISTS (financial records preserved)
> 7. Assert `deletion_schedules.executed_at` is now set
> 8. Run purge again → assert "No members to purge"
>
> **Expected result**: Expired members hard-deleted. Financial records intact. Idempotent.
