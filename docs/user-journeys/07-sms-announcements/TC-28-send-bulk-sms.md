# TC-28 — Send Bulk SMS Announcement

## Prompt for LLM

> **Context**: Braeside CMS. Announcement page: `/announcements`. API: `POST /api/v1/announcements/send` (returns 202 async). SMS sent via queue job.
>
> **Task**: Write a Playwright E2E test for **sending a bulk SMS announcement**.
>
> **Steps to test**:
> 1. Login as admin, create 5 test members with cell numbers via API
> 2. Navigate to `/announcements`
> 3. Assert AnnouncementSend page renders with textarea, character counter, recipient preview
> 4. Type message "Sunday service at 9am. God bless!" into textarea
> 5. Assert character counter shows correct count
> 6. Click "Preview Recipients" → assert count shows 5
> 7. Click "Send" → assert 202 accepted response
> 8. Assert success notification shown
> 9. Check announcement history list → new entry visible with status "Queued" or "Sent"
>
> **Expected result**: Announcement queued asynchronously. History updated. Character counter accurate.
