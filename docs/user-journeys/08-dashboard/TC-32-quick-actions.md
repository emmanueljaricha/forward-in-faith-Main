# TC-32 — Dashboard Quick Actions

## Prompt for LLM

> **Context**: Braeside CMS. Dashboard page: `/dashboard`. Quick action buttons navigate to forms.
>
> **Task**: Write a Playwright E2E test for **dashboard quick action navigation**.
>
> **Steps to test**:
> 1. Login as admin, navigate to `/dashboard`
> 2. Assert quick action buttons/links are visible: "+ Member", "+ Tithe", "📨 SMS" (or equivalent)
> 3. Click "+ Member" → assert navigation to `/members/new`
> 4. Go back to dashboard
> 5. Click "+ Tithe" → assert navigation to `/tithes/new`
> 6. Go back to dashboard
> 7. Click "📨 SMS" → assert navigation to `/announcements`
>
> **Expected result**: Quick actions navigate to correct forms. Back navigation works.
