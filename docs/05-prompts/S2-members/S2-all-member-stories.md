# Sprint 2 — Member Management (12 Stories)

All stories in this sprint relate to SDS Part 1 Features F1.1–F1.5, SDS Part 3 API Group 2 (Members) and Group 10 (Lookups).

**Pre-requisites:** Sprint 1 complete (Auth, RBAC, AssemblyScope middleware).

---

## S2.1 — List Members (Paginated, Filtered, Searchable)

### Task
Implement GET `/api/v1/members` with pagination, search, filtering, and assembly scoping.

### Instructions
1. Create `app/Http/Controllers/Api/V1/MemberController.php` → `index()`.
2. Create `app/Models/Member.php` — see SDS Part 4 §1.2 for complete model (table: `people_info`, PK: `member_id`, SoftDeletes, encrypted casts for cell/email/address, `scopeForUser`, `scopeActive`, relationships).
3. Create `app/Repositories/Contracts/MemberRepositoryInterface.php` and `app/Repositories/MemberRepository.php`.
4. Create `app/Http/Resources/MemberResource.php` — see SDS Part 4 §1.2 for field mapping.
5. Query params: `?search=` (name, surname, email, cell — case-insensitive LIKE), `&membership_type=`, `&status_level=`, `&church_title=`, `&assembly_id=`, `&cell_group_id=`, `&include_deleted=true` (Admin only), `&page=1&per_page=20`, `&sort=surname&order=asc`.
6. Auto-apply `scopeForUser` via AssemblyScope middleware.
7. Return `MemberCollection` with pagination meta.

### Tests
```php
it('returns paginated members for user assembly', ...);
it('searches by name partial match', ...);
it('filters by membership_type', ...);
it('admin sees all assemblies', ...);
it('admin can include soft-deleted', ...);
it('non-admin cannot see deleted', ...);
```

### Acceptance Criteria
- [ ] Paginated results with meta (current_page, total, last_page)
- [ ] Search works across name, surname, email, cell
- [ ] Filters combine with AND logic
- [ ] Assembly scoping enforced for non-admin
- [ ] Soft-deleted hidden by default

---

## S2.2 — Add New Member

### Task
Implement POST `/api/v1/members`.

### Instructions
1. Create `app/Http/Requests/Member/StoreMemberRequest.php` — see SDS Part 4 §1.2 for complete validation rules.
2. Create `app/Services/MemberService.php` → `createMember(array $data, User $user)`.
3. Validation rules:
   - name/surname: required, 1-100 chars, `regex:/^[\pL\s\-]+$/u`, Title Case via mutator
   - email: nullable, RFC 5322, unique among active (where deleted_at IS NULL), lowercase
   - cell: nullable, SA mobile regex `^(\+27|0)[6-8][0-9]{8}$`, normalize to +27 format
   - Custom: at least one of email OR cell required (400 if neither)
   - dob: required, date, not future, age ≥ 16
   - gender: required, in:M,F,Other
   - membership_type: required, exists in membership_type table
   - assembly_id: required, exists, user must have access
4. Duplicate warning: if name+surname+dob match existing active member → include `warning: "Possible duplicate"` in response.
5. If soft-deleted member has same email → 409 with `existing_member_id` for restore option.
6. If `membership_type == 'New Believer'` → dispatch `SendWelcomeMessage` job.
7. Audit log: `member_created` with all field values.
8. Return 201 with `MemberResource`.

### Acceptance Criteria
- [ ] Valid data → 201 with member object
- [ ] Missing email AND cell → 400
- [ ] Duplicate email → 409
- [ ] Future DOB → 422
- [ ] Age < 16 → 422
- [ ] New Believer → welcome job dispatched
- [ ] Audit log created

---

## S2.3 — Edit Member

### Task
Implement PUT `/api/v1/members/{id}`.

### Instructions
1. Create `app/Http/Requests/Member/UpdateMemberRequest.php` — same rules as Store but all optional.
2. Optimistic locking: check `If-Unmodified-Since` header vs `updated_at`. Mismatch → 409 Conflict.
3. Update only provided fields. Audit log with old→new values.
4. Cannot change assembly_id unless Admin.

### Acceptance Criteria
- [ ] Partial update works (only change surname)
- [ ] Concurrent edit detected → 409
- [ ] Audit log shows changed fields with old/new values

---

## S2.4 — Soft Delete Member

### Task
Implement DELETE `/api/v1/members/{id}`.

### Instructions
1. Admin-only. Soft delete (set `deleted_at`).
2. Check: member has no unpaid pledges. If any → 400 `{ message: "Member has outstanding pledges" }`.
3. Schedule hard delete: insert into `deletion_schedules` (table=people_info, record_id, scheduled_for=NOW+90 days).
4. Audit log: `member_deleted`.

### Acceptance Criteria
- [ ] Member marked as soft-deleted
- [ ] Still in DB, queryable with `include_deleted=true`
- [ ] Unpaid pledges block deletion
- [ ] deletion_schedules record created

---

## S2.5 — Restore Soft-Deleted Member

### Task
Implement POST `/api/v1/members/{id}/restore`.

### Instructions
1. Admin-only. Find member with trashed. Restore (`deleted_at = null`).
2. Cancel deletion_schedules entry.
3. Audit log: `member_restored`.

### Acceptance Criteria
- [ ] Deleted member restored to active
- [ ] deletion_schedules record cancelled
- [ ] Member appears in normal lists again

---

## S2.6 — View Member Profile

### Task
Implement GET `/api/v1/members/{id}`.

### Instructions
1. Return full member with eager-loaded relationships: title, assembly, cellGroup, tithes (latest 10), pledges (Open ones).
2. Include computed fields: full_name, age.
3. Include `GET /api/v1/members/{id}/financial-summary` data inline or as sub-resource.

### Acceptance Criteria
- [ ] Returns member with relationships
- [ ] Includes tithes and pledges summary
- [ ] 404 for non-existent member
- [ ] Assembly-scoped for non-admin

---

## S2.7 — Geographic Hierarchy Lookups (Cascading)

### Task
Implement cascading geographic lookup endpoints.

### Instructions
1. In `app/Http/Controllers/Api/V1/LookupController.php`, add methods:
   - `countries()` → GET `/api/v1/lookups/countries` → all countries
   - `provinces()` → GET `/api/v1/lookups/provinces?country_id=` → filtered
   - `districts()` → GET `/api/v1/lookups/districts?province_id=` → filtered
   - `regions()` → GET `/api/v1/lookups/regions?district_id=` → filtered
   - `assemblies()` → GET `/api/v1/lookups/assemblies?region_id=` → filtered
2. Each returns `[{ id, name }]` — no pagination (small datasets).
3. Missing parent param → 422.

2. Create `resources/js/components/CascadingDropdown.jsx`:
   - Props: `control`, `name` (for React Hook Form)
   - Country dropdown → on select, fetch provinces → on select, fetch districts → etc.
   - Show loading spinner between API calls
   - Clear child values when parent changes

### Acceptance Criteria
- [ ] All 5 endpoints return filtered data
- [ ] React CascadingDropdown auto-loads next level
- [ ] Child resets when parent changes

---

## S2.8 — All Reference Lookups API

### Task
Implement all remaining lookup endpoints.

### Instructions
Add to `LookupController.php`:
- GET `/api/v1/lookups/titles` → tb_title
- GET `/api/v1/lookups/nationalities` → nationality
- GET `/api/v1/lookups/languages` → language
- GET `/api/v1/lookups/church-titles` → church_title
- GET `/api/v1/lookups/departments` → department (filtered by assembly)
- GET `/api/v1/lookups/membership-types` → membership_type
- GET `/api/v1/lookups/payment-modes` → payment_mode
- GET `/api/v1/lookups/pledge-statuses` → pledge_status
- GET `/api/v1/lookups/speakers` → speakers

All return `[{ id, name }]`. Cache 60 min (reference data rarely changes).

### Acceptance Criteria
- [ ] All 9 lookup endpoints return data
- [ ] Response cached for 60 minutes

---

## S2.9 — Audit Log Service

### Task
Create reusable `AuditService` for logging all CRUD operations.

### Instructions
1. Create `app/Services/AuditService.php`:
   ```php
   public function log(string $action, string $table, ?int $recordId, User $user, ?array $oldValues = null, ?array $newValues = null): void
   ```
2. Insert into `audit_logs` table with: user_id, user_name, action, table_name, record_id, old_values (JSON), new_values (JSON), ip_address, user_agent, assembly_id.
3. PII masking: mask email/cell in old_values/new_values display (store raw, mask on read).
4. Create `app/Http/Middleware/AuditLog.php` — auto-capture IP and user agent.

### Acceptance Criteria
- [ ] `AuditService::log()` creates audit_logs entry
- [ ] JSON old_values/new_values correctly serialized
- [ ] IP address captured from request
- [ ] Works for all CRUD operations

---

## S2.10 — Member List Page (React)

### Task
Create React member list page. See SDS Part 4 §1.3 MemberList example for reference.

### Instructions
1. Create `resources/js/pages/Members/MemberList.jsx` — see SDS Part 4 code example.
2. TanStack Query for data fetching with queryKey `['members', { page, search, filters }]`.
3. DataTable with columns: Name, Surname, Email, Cell, Type, Status, Assembly.
4. Search bar, filter dropdowns for membership_type and status.
5. Clickable rows → navigate to `/members/{id}`.
6. "Add Member" button → navigate to `/members/new`.
7. Pagination controls.

### Acceptance Criteria
- [ ] Table renders with real API data
- [ ] Search updates results (debounced 300ms)
- [ ] Pagination works
- [ ] Row click navigates to profile

---

## S2.11 — Member Form Page (React)

### Task
Create React member add/edit form. See SDS Part 4 §1.3 for patterns.

### Instructions
1. Create `resources/js/pages/Members/MemberForm.jsx`.
2. React Hook Form with all member fields.
3. CascadingDropdown for Country→Assembly.
4. Lookups loaded via TanStack Query (titles, nationalities, languages, church titles, departments).
5. Inline validation errors from both client-side and server-side (API 422 responses).
6. Mode: "Add" (POST) or "Edit" (PUT, pre-fill from API).
7. Success → redirect to member profile with toast.

### Acceptance Criteria
- [ ] All fields render with proper input types
- [ ] Cascading dropdowns work
- [ ] Server validation errors shown inline
- [ ] Submit creates/updates member

---

## S2.12 — Member Profile Page (React)

### Task
Create React member profile page.

### Instructions
1. Create `resources/js/pages/Members/MemberProfile.jsx`.
2. Show: member details, recent tithes (table, latest 10), open pledges, cell group.
3. Action buttons: Edit, Delete (with confirmation modal), Quick Tithe.
4. Tab layout: Details | Tithes | Pledges | Cell Group.

### Acceptance Criteria
- [ ] Profile loads with all data
- [ ] Tabs switch content
- [ ] Delete shows confirmation and calls DELETE API
- [ ] Edit navigates to form pre-filled
