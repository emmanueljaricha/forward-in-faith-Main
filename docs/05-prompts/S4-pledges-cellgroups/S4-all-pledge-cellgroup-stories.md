# Sprint 4 — Pledges, Offerings & Cell Groups (13 Stories)

SDS Part 1 F2.2–F2.4, F3.1–F3.3 | SDS Part 3 Groups 4–6

**Pre-requisites:** Sprint 3 complete (TitheService, SmsService, ReceiptService).

---

## S4.1 — Create Pledge

### Task
Implement POST `/api/v1/pledges`.

### Instructions
1. Create `app/Models/Pledge.php` (table: `pledges`, PK: `pledge_id`). Relationships: `belongsTo(Member)`, `hasMany(HonourPledge)`.
2. Create `app/Services/PledgeService.php` → `createPledge(data, user)`.
3. Create `app/Http/Requests/Pledge/StorePledgeRequest.php`: member_id required+exists, amount_pledged required+gt:0, date required, date_to_honour_pledge nullable+after:today, pledge_towards required+exists.
4. Set: balance_due = amount_pledged, payments_to_date = 0, pledge_status = 'Open'.
5. Denormalize member firstname/surname.
6. Send SMS: "Dear {{name}}, your pledge of ZAR {{amount}} towards {{purpose}} has been recorded."
7. Audit log: `pledge_created`.

### Acceptance Criteria
- [ ] Pledge created with correct initial values
- [ ] Balance = amount pledged
- [ ] SMS sent to member
- [ ] Inactive member → 400
- [ ] Audit logged

---

## S4.2 — List Pledges
GET `/api/v1/pledges`. Paginated, filterable by member_id, pledge_status, pledge_towards, date range. Assembly scoped.

## S4.3 — View Pledge Detail
GET `/api/v1/pledges/{id}`. Return pledge with all payments (hasMany HonourPledge). Include calculated progress percentage.

---

## S4.4 — Record Pledge Payment (Honour)

### Task
Implement POST `/api/v1/pledges/{id}/payments`.

### Instructions
1. Create `app/Models/HonourPledge.php` (table: `honour_pledge`).
2. Request: `{ amount_paid, date }`.
3. Validate: amount_paid > 0 AND amount_paid ≤ pledge.balance_due. Overpayment → 400 `{ error_code: "INSUFFICIENT_BALANCE", message: "Payment exceeds balance due" }`.
4. Update pledge: `payments_to_date += amount_paid`, `balance_due -= amount_paid`.
5. If `balance_due == 0` → set `pledge_status = 'Honoured'`.
6. Generate receipt number, denormalize member name.
7. Send SMS receipt.
8. Audit log: `pledge_payment`.

### Acceptance Criteria
- [ ] Balance correctly reduced
- [ ] Auto-set 'Honoured' when fully paid
- [ ] Overpayment blocked (400)
- [ ] Receipt number generated
- [ ] SMS sent

---

## S4.5 — List Pledge Payments
GET `/api/v1/pledges/{id}/payments`. Return all honour_pledge records for a pledge. Ordered by date DESC.

---

## S4.6 — Record Freewill Offering

### Task
Implement POST `/api/v1/offerings`.

### Instructions
1. Create `app/Models/FreewillOffering.php` (table: `freewill_offering`).
2. Request: `{ date, amount_received, offering_type_id }`.
3. Validation: amount > 0, date not future.
4. Assembly-scoped.
5. Audit log: `offering_recorded`.

### Acceptance Criteria
- [ ] Offering recorded with correct assembly
- [ ] Amount validation enforced

## S4.7 — List Offerings
GET `/api/v1/offerings`. Paginated, filterable by date range.

---

## S4.8 — Manage Cell Groups (CRUD)

### Task
Implement full CRUD for cell groups.

### Instructions
1. Create `app/Models/CellGroup.php` (table: `cell_groups`, SoftDeletes). Relationships: `belongsTo(CellGroupArea)`, `hasMany(CellGroupMember)`, `hasMany(CellGroupActivity)`.
2. Create `app/Services/CellGroupService.php`.
3. POST `/api/v1/cell-groups`: group_name (required, unique per assembly), leader member_id, area_id.
4. PUT `/api/v1/cell-groups/{id}`: update any field.
5. DELETE `/api/v1/cell-groups/{id}`: soft delete. Warn if has active members (confirm required).
6. GET `/api/v1/cell-groups/{id}`: return group with member list and latest 10 activities.
7. GET `/api/v1/cell-groups`: list with member_count eager loaded.

### Acceptance Criteria
- [ ] CRUD operations all working
- [ ] Unique group names per assembly
- [ ] Soft delete with member reassignment prompt
- [ ] Member count shown in list

---

## S4.9 — Assign Members to Cell Groups

### Task
POST `/api/v1/cell-groups/{id}/members` and DELETE `/api/v1/cell-groups/{id}/members/{memberId}`.

### Instructions
1. POST accepts `{ member_ids: [1, 2, 3] }` — bulk assign.
2. Member must belong to same assembly as cell group.
3. Member cannot be in 2 groups simultaneously — remove from old group first (or error).
4. DELETE removes single member.
5. Update `people_info.cell_group` denormalized field.

### Acceptance Criteria
- [ ] Bulk assign works
- [ ] Cross-assembly assignment blocked
- [ ] Remove from group works

---

## S4.10 — Record Cell Group Activity

### Task
Implement POST `/api/v1/cell-groups/{id}/activities` and GET list.

### Instructions
1. Create `app/Models/CellGroupActivity.php`.
2. POST: date, theme, summary, attendance count, new_believers, visitors, freewill_offering.
3. GET: paginated list of activities for the group, ordered by date DESC.

### Acceptance Criteria
- [ ] Activity recorded with all fields
- [ ] List shows latest activities first

---

## S4.11 — Cell Group Areas CRUD
GET `/api/v1/cell-group-areas` and POST. Simple CRUD for area names. Assembly scoped.

---

## S4.12 — Pledge Pages (React)

### Instructions
1. `resources/js/pages/Finance/PledgeList.jsx` — DataTable with: Member, Amount, Balance, Status, Due Date.
2. `resources/js/pages/Finance/PledgeForm.jsx` — form with MemberAutocomplete, amount, purpose dropdown, due date.
3. `resources/js/pages/Finance/PledgePaymentForm.jsx` — payment form showing remaining balance, amount input.
4. Pledge progress bar (paid / total).

---

## S4.13 — Cell Group Pages (React)

### Instructions
1. `resources/js/pages/CellGroups/CellGroupList.jsx` — cards or table view with: Group Name, Leader, Area, Member Count.
2. `resources/js/pages/CellGroups/CellGroupDetail.jsx` — group info, member list (with remove button), activity history, "Add Members" modal.
3. `resources/js/pages/CellGroups/ActivityForm.jsx` — quick record activity form.
