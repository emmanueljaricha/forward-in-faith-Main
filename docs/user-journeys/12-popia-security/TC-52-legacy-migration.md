# TC-52 — Legacy Data Migration

## Prompt for LLM

> **Context**: Braeside CMS. Artisan command: `php artisan legacy:migrate`. Reads from legacy DB connection, normalizes phone (0→+27) and email (lowercase), idempotent inserts, error CSV logging.
>
> **Task**: Write a Playwright E2E test (or integration test) for the **legacy data migration command**.
>
> **Steps to test**:
> 1. Set up legacy DB connection with test data: 5 members with local phone numbers (e.g., "0712345678"), 3 tithes, 2 administrators with plaintext passwords
> 2. Run `php artisan legacy:migrate --dry-run` → assert counts shown without writes
> 3. Run `php artisan legacy:migrate` → assert success, members migrated
> 4. Assert phone normalized: "0712345678" → "+27712345678"
> 5. Assert email lowercased: "John@EXAMPLE.com" → "john@example.com"
> 6. Run migration again → assert idempotent (0 new records, no errors)
> 7. Insert an invalid record in legacy DB (missing required field)
> 8. Run migration → assert error CSV generated at `storage/logs/migration_errors.csv`
> 9. Assert valid records still migrated despite the one error
>
> **Expected result**: Data normalized, idempotent, errors logged to CSV, partial failure doesn't block entire migration.
