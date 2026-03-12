# BRAESIDE SDS — PART 4: ARCHITECTURE, SECURITY, DEPLOYMENT & TESTING
## Laravel 11 + React 18 + TailwindCSS 3

**Version:** 2.0 | **Date:** 2026-03-09

---

# 1. LARAVEL ARCHITECTURE

## 1.1 Directory Structure

```
braeside/
├── app/
│   ├── Http/
│   │   ├── Controllers/Api/V1/     # RESTful controllers (thin, delegate to services)
│   │   │   ├── AuthController.php
│   │   │   ├── MemberController.php
│   │   │   ├── TitheController.php
│   │   │   ├── PledgeController.php
│   │   │   ├── CellGroupController.php
│   │   │   ├── AnnouncementController.php
│   │   │   ├── UserController.php
│   │   │   ├── AuditLogController.php
│   │   │   ├── DashboardController.php
│   │   │   ├── ReportController.php
│   │   │   └── LookupController.php
│   │   ├── Requests/                # Form Request validation
│   │   │   ├── Member/StoreMemberRequest.php
│   │   │   ├── Member/UpdateMemberRequest.php
│   │   │   ├── Tithe/StoreTitheRequest.php
│   │   │   ├── Pledge/StorePledgeRequest.php
│   │   │   └── ...
│   │   ├── Resources/               # API Resource transformers
│   │   │   ├── MemberResource.php
│   │   │   ├── MemberCollection.php
│   │   │   ├── TitheResource.php
│   │   │   └── ...
│   │   └── Middleware/
│   │       ├── AssemblyScope.php     # Auto-filter by user's assembly
│   │       ├── AuditLog.php          # Automatic audit logging
│   │       └── CheckPermission.php   # RBAC gate
│   ├── Models/                       # Eloquent models
│   │   ├── Member.php                # SoftDeletes, audit, relationships
│   │   ├── Tithe.php
│   │   ├── Pledge.php
│   │   ├── CellGroup.php
│   │   ├── Announcement.php
│   │   ├── User.php                  # extends Authenticatable
│   │   ├── AuditEntry.php
│   │   └── ... (one per table)
│   ├── Services/                     # Business logic layer
│   │   ├── MemberService.php
│   │   ├── TitheService.php
│   │   ├── PledgeService.php
│   │   ├── CellGroupService.php
│   │   ├── AnnouncementService.php
│   │   ├── SmsService.php            # SMS provider abstraction
│   │   ├── ReceiptService.php        # PDF receipt generation
│   │   └── AuditService.php
│   ├── Repositories/                 # Data access abstraction
│   │   ├── Contracts/
│   │   │   ├── MemberRepositoryInterface.php
│   │   │   └── ...
│   │   ├── MemberRepository.php
│   │   └── ...
│   ├── Jobs/                         # Queued background jobs
│   │   ├── SendTitheReceipt.php      # SMS + Email + PDF for tithe
│   │   ├── SendWelcomeMessage.php    # New believer onboarding
│   │   ├── SendBulkSms.php           # Announcement batch
│   │   ├── PurgeDeletedMembers.php   # 90-day hard delete
│   │   └── GenerateReport.php
│   ├── Events/
│   │   ├── TitheRecorded.php
│   │   ├── MemberCreated.php
│   │   └── AnnouncementSent.php
│   ├── Listeners/
│   │   ├── QueueTitheReceipt.php
│   │   ├── QueueWelcomeMessage.php
│   │   └── LogAuditEvent.php
│   ├── Notifications/
│   │   ├── TitheReceiptNotification.php
│   │   └── WelcomeNotification.php
│   └── Exceptions/
│       ├── MemberNotFoundException.php
│       ├── DuplicateEmailException.php
│       ├── InsufficientPermissionException.php
│       └── SmsDeliveryException.php
├── database/
│   ├── migrations/                   # One migration per table
│   ├── seeders/
│   │   ├── DatabaseSeeder.php
│   │   ├── ReferenceDataSeeder.php   # Titles, statuses, payment modes
│   │   ├── GeographySeeder.php       # Countries, provinces, etc.
│   │   └── TestDataSeeder.php        # Fake members, tithes for dev
│   └── factories/                    # Model factories for testing
├── resources/
│   ├── js/                           # React 18 + Vite
│   │   ├── app.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Members/
│   │   │   │   ├── MemberList.jsx
│   │   │   │   ├── MemberForm.jsx
│   │   │   │   └── MemberProfile.jsx
│   │   │   ├── Finance/
│   │   │   │   ├── TitheForm.jsx
│   │   │   │   ├── TitheList.jsx
│   │   │   │   ├── PledgeList.jsx
│   │   │   │   └── PledgePaymentForm.jsx
│   │   │   ├── CellGroups/
│   │   │   ├── Announcements/
│   │   │   ├── Admin/
│   │   │   └── Reports/
│   │   ├── components/
│   │   │   ├── Layout/ (Sidebar, Header, Footer)
│   │   │   ├── DataTable.jsx         # TanStack Table wrapper
│   │   │   ├── FormField.jsx
│   │   │   ├── CascadingDropdown.jsx # Country→Province→etc
│   │   │   ├── MemberAutocomplete.jsx
│   │   │   └── KpiCard.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useMembers.js         # TanStack Query hooks
│   │   │   └── useLookups.js
│   │   └── lib/
│   │       ├── api.js                # Axios instance with auth interceptor
│   │       └── constants.js
│   └── css/
│       └── app.css                   # TailwindCSS entry
├── routes/
│   └── api.php                       # All /api/v1 routes
├── config/
│   ├── sms.php                       # SMS provider config
│   └── braeside.php                  # App-specific config
└── tests/
    ├── Unit/
    │   ├── Services/MemberServiceTest.php
    │   ├── Services/TitheServiceTest.php
    │   └── Models/MemberTest.php
    ├── Feature/
    │   ├── Api/MemberApiTest.php
    │   ├── Api/TitheApiTest.php
    │   └── Api/AuthApiTest.php
    └── Browser/ (Dusk)
        └── MemberWorkflowTest.php
```

## 1.2 Design Patterns

### Repository Pattern (Data Access)
```php
// app/Repositories/Contracts/MemberRepositoryInterface.php
interface MemberRepositoryInterface {
    public function findById(int $id): ?Member;
    public function findByAssembly(int $assemblyId, array $filters = []): LengthAwarePaginator;
    public function create(array $data): Member;
    public function update(int $id, array $data): Member;
    public function softDelete(int $id): bool;
    public function restore(int $id): bool;
}

// Bound in AppServiceProvider:
$this->app->bind(MemberRepositoryInterface::class, MemberRepository::class);
```

### Service Layer (Business Logic)
```php
// app/Services/TitheService.php
class TitheService {
    public function __construct(
        private TitheRepositoryInterface $titheRepo,
        private MemberRepositoryInterface $memberRepo,
        private ReceiptService $receiptService,
        private AuditService $auditService
    ) {}

    public function recordTithe(array $data, User $user): Tithe {
        $member = $this->memberRepo->findById($data['member_id']);
        if (!$member || $member->status_level === 'Suspended') {
            throw new ValidationException('Member not found or suspended');
        }

        $receiptNo = $this->receiptService->generateReceiptNumber($member->assembly_id);

        $tithe = $this->titheRepo->create([
            ...$data,
            'receipt' => $receiptNo,
            'receipted_by' => $user->fullname,
            'firstname' => $member->name,
            'surname' => $member->surname,
            'assembly_id' => $member->assembly_id,
        ]);

        // Dispatch async job — SMS + Email + PDF
        SendTitheReceipt::dispatch($tithe, $member);

        $this->auditService->log('tithe_recorded', 'tithing', $tithe->tithe_id, $user);

        return $tithe;
    }
}
```

### Form Request Validation
```php
// app/Http/Requests/Member/StoreMemberRequest.php
class StoreMemberRequest extends FormRequest {
    public function rules(): array {
        return [
            'name' => 'required|string|max:100|regex:/^[\pL\s\-]+$/u',
            'surname' => 'required|string|max:100|regex:/^[\pL\s\-]+$/u',
            'email' => 'nullable|email|max:254|unique:people_info,email,NULL,member_id,deleted_at,NULL',
            'cell' => ['nullable', 'max:20', 'regex:/^(\+27|0)[6-8][0-9]{8}$/'],
            'gender' => 'required|in:M,F,Other',
            'dob' => 'required|date|before_or_equal:today|before:' . now()->subYears(16)->format('Y-m-d'),
            'membership_type' => 'required|exists:membership_type,member_status',
            'assembly_id' => 'required|exists:tb_assembly,assembly_id',
            'cell_group_id' => 'nullable|exists:cell_groups,group_id',
        ];
    }

    public function withValidator($validator) {
        $validator->after(function ($validator) {
            if (!$this->email && !$this->cell) {
                $validator->errors()->add('contact', 'At least one of email or cell is required.');
            }
        });
    }
}
```

### Eloquent Model (Complete Example)
```php
// app/Models/Member.php
namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Member extends Model {
    use SoftDeletes;

    protected $table = 'people_info';
    protected $primaryKey = 'member_id';
    protected $fillable = [
        'title_id', 'name', 'surname', 'email', 'cell', 'telephone',
        'address', 'gender', 'dob', 'marital', 'membership_type',
        'status_level', 'church_title', 'department', 'assembly',
        'cell_group', 'Nationality', 'native_language', 'join_date',
        'country_id', 'province_id', 'district_id', 'region_id',
        'assembly_id', 'created_by', 'updated_by',
    ];

    protected $casts = [
        'dob'        => 'date',
        'join_date'  => 'date',
        'deleted_at' => 'datetime',
        'cell'       => 'encrypted',   // PII encryption at rest
        'email'      => 'encrypted',
        'address'    => 'encrypted',
    ];

    protected $hidden = ['address', 'created_by', 'updated_by'];

    // ─── Relationships ─────────────────────────────
    public function tithes()    { return $this->hasMany(Tithe::class, 'member_id'); }
    public function pledges()   { return $this->hasMany(Pledge::class, 'member_id'); }
    public function cellGroup() { return $this->belongsTo(CellGroup::class, 'cell_group_id', 'group_id'); }
    public function assembly()  { return $this->belongsTo(Assembly::class, 'assembly_id'); }
    public function title()     { return $this->belongsTo(Title::class, 'title_id'); }
    public function consents()  { return $this->hasMany(Consent::class, 'member_id'); }

    // ─── Scopes ────────────────────────────────────
    public function scopeForUser($query, User $user) {
        if ($user->access_level !== 'Admin') {
            $query->where('assembly_id', $user->assembly_id);
        }
    }
    public function scopeActive($query)       { $query->where('status_level', 'Active'); }
    public function scopeNewBelievers($query) { $query->where('membership_type', 'New Believer'); }

    // ─── Accessors ─────────────────────────────────
    public function getFullNameAttribute(): string {
        return trim("{$this->name} {$this->surname}");
    }

    public function getAgeAttribute(): ?int {
        return $this->dob?->age;
    }
}
```

### API Resource Transformer
```php
// app/Http/Resources/MemberResource.php
namespace App\Http\Resources;

use Illuminate\Http\Resources\Json\JsonResource;

class MemberResource extends JsonResource {
    public function toArray($request): array {
        return [
            'member_id'       => $this->member_id,
            'name'            => $this->name,
            'surname'         => $this->surname,
            'full_name'       => $this->full_name,
            'email'           => $this->email,
            'cell'            => $this->cell,
            'gender'          => $this->gender,
            'dob'             => $this->dob?->format('Y-m-d'),
            'age'             => $this->age,
            'join_date'       => $this->join_date?->format('Y-m-d'),
            'membership_type' => $this->membership_type,
            'status_level'    => $this->status_level,
            'church_title'    => $this->church_title,
            'assembly'        => $this->assembly?->assembly_name ?? $this->assembly,
            'cell_group'      => $this->cellGroup?->group_name ?? $this->cell_group,
            'deleted_at'      => $this->when($this->trashed(), $this->deleted_at?->toIso8601String()),
            'created_at'      => $this->created_at->toIso8601String(),
            'updated_at'      => $this->updated_at->toIso8601String(),
            // Conditionally loaded relationships
            'tithes'          => TitheResource::collection($this->whenLoaded('tithes')),
            'pledges'         => PledgeResource::collection($this->whenLoaded('pledges')),
        ];
    }
}
```

### SMS Provider Interface & Implementation
```php
// app/Services/Contracts/SmsProviderInterface.php
namespace App\Services\Contracts;

interface SmsProviderInterface {
    public function send(string $phone, string $message): SmsResult;
    public function checkDeliveryStatus(string $messageId): DeliveryStatus;
    public function getBalance(): float;
}

// app/Services/Sms/ClickatellProvider.php
class ClickatellProvider implements SmsProviderInterface {
    public function send(string $phone, string $message): SmsResult {
        $response = Http::withHeaders([
            'Authorization' => config('sms.clickatell.api_key'),
            'Content-Type'  => 'application/json',
        ])->post('https://platform.clickatell.com/v1/message', [
            'to'      => [$phone],
            'content' => $message,
        ]);

        if ($response->successful()) {
            return new SmsResult(true, $response->json('messages.0.apiMessageId'));
        }
        return new SmsResult(false, null, $response->json('error'));
    }
}

// app/Services/SmsService.php — Fallback logic
class SmsService {
    private array $providers;

    public function __construct() {
        $primary = config('sms.default');    // 'clickatell'
        $fallback = config('sms.fallback');  // 'bulksms'
        $this->providers = [
            app("sms.provider.$primary"),
            $fallback ? app("sms.provider.$fallback") : null,
        ];
    }

    public function send(string $phone, string $message): SmsResult {
        foreach (array_filter($this->providers) as $provider) {
            $result = $provider->send($phone, $message);
            if ($result->success) return $result;
            Log::warning("SMS via " . get_class($provider) . " failed, trying next");
        }
        throw new SmsDeliveryException("All SMS providers failed for $phone");
    }
}
```

### Queue Configuration
```php
// config/queue.php — Key settings
// Development: QUEUE_CONNECTION=database (no Redis required)
// Production:  QUEUE_CONNECTION=redis (faster, use with Laravel Horizon)

// Job retry strategy (set per-job):
// app/Jobs/SendTitheReceipt.php
class SendTitheReceipt implements ShouldQueue {
    public $tries = 3;           // Max attempts
    public $backoff = [60, 300, 600]; // Retry delays: 1min, 5min, 10min
    public $timeout = 30;        // Max execution time per attempt

    public function failed(\Throwable $e): void {
        // Update tithe record: sms_sent=false
        // Log error for monitoring dashboard
        Log::error("Tithe receipt failed for tithe #{$this->tithe->tithe_id}", [
            'error' => $e->getMessage(),
        ]);
    }
}
```

## 1.3 React Frontend Examples

### API Client Setup
```jsx
// resources/js/lib/api.js
import axios from 'axios';

const api = axios.create({
    baseURL: '/api/v1',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
});

// Auto-attach JWT token to every request
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('auth_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

// Auto-redirect on 401 (token expired)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('auth_token');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
```

### MemberList Page (TanStack Query + DataTable)
```jsx
// resources/js/pages/Members/MemberList.jsx
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import api from '../../lib/api';
import DataTable from '../../components/DataTable';

const columns = [
    { accessorKey: 'name',            header: 'Name' },
    { accessorKey: 'surname',         header: 'Surname' },
    { accessorKey: 'email',           header: 'Email' },
    { accessorKey: 'cell',            header: 'Cell' },
    { accessorKey: 'membership_type', header: 'Type' },
    { accessorKey: 'status_level',    header: 'Status' },
    { accessorKey: 'assembly',        header: 'Assembly' },
];

export default function MemberList() {
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState('');

    const { data, isLoading, error } = useQuery({
        queryKey: ['members', { page, search }],
        queryFn: () => api.get('/members', {
            params: { page, per_page: 20, search, sort: 'surname', order: 'asc' }
        }).then(res => res.data),
    });

    if (error) return <div className="text-red-500 p-4">Error: {error.message}</div>;

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-900">Members</h1>
                <a href="/members/new"
                   className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
                    + Add Member
                </a>
            </div>
            <input type="text" placeholder="Search by name, email, cell..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full border border-gray-300 rounded-lg px-4 py-2
                           focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
            <DataTable
                columns={columns} data={data?.data ?? []} isLoading={isLoading}
                pagination={data?.meta} onPageChange={setPage}
            />
        </div>
    );
}
```

### TitheForm (React Hook Form)
```jsx
// resources/js/pages/Finance/TitheForm.jsx
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';
import MemberAutocomplete from '../../components/MemberAutocomplete';

export default function TitheForm() {
    const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
        defaultValues: { date_paid: new Date().toISOString().split('T')[0], payment_mode: 'Cash' }
    });
    const queryClient = useQueryClient();

    const mutation = useMutation({
        mutationFn: (data) => api.post('/tithes', data),
        onSuccess: (res) => {
            queryClient.invalidateQueries(['tithes']);
            alert(`Tithe recorded. Receipt: ${res.data.data.receipt}`);
            reset();
        },
        onError: (err) => {
            const msg = err.response?.data?.message || 'Failed to record tithe';
            alert(msg);
        },
    });

    return (
        <form onSubmit={handleSubmit((data) => mutation.mutate(data))} className="space-y-4 max-w-lg">
            <h2 className="text-xl font-semibold">Record Tithe</h2>
            <MemberAutocomplete control={control} name="member_id" rules={{ required: 'Member is required' }} />
            <div>
                <label className="block text-sm font-medium text-gray-700">Amount (ZAR)</label>
                <input type="number" step="0.01" min="0.01" max="999999.99"
                    {...register('amount', { required: 'Amount is required', min: { value: 0.01, message: '> 0' } })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm
                               focus:border-indigo-500 focus:ring-indigo-500" />
                {errors.amount && <p className="text-red-500 text-sm">{errors.amount.message}</p>}
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Date Paid</label>
                <input type="date" {...register('date_paid', { required: true })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Payment Mode</label>
                <select {...register('payment_mode', { required: true })}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm">
                    <option value="Cash">Cash</option>
                    <option value="EFT">EFT</option>
                    <option value="Card">Card</option>
                    <option value="Mobile Money">Mobile Money</option>
                </select>
            </div>
            <button type="submit" disabled={mutation.isPending}
                className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50">
                {mutation.isPending ? 'Recording...' : 'Record Tithe'}
            </button>
        </form>
    );
}
```

### Environment-Specific Configuration
```env
# .env.testing — used by PHPUnit/Pest
APP_ENV=testing
APP_DEBUG=true
DB_DATABASE=braeside_test
SMS_PROVIDER=log                  # Logs SMS instead of sending
MAIL_MAILER=array                 # Captures emails in memory for assertions
QUEUE_CONNECTION=sync             # Runs jobs immediately (no queue)

# .env.production — deployed server
APP_ENV=production
APP_DEBUG=false
APP_URL=https://braeside.fifultracity.co.za
DB_USERNAME=braeside_app
DB_PASSWORD=[strong_password]
SMS_PROVIDER=clickatell
MAIL_ENCRYPTION=tls
QUEUE_CONNECTION=redis
SESSION_SECURE_COOKIE=true
FORCE_HTTPS=true
```

---

# 2. SECURITY ARCHITECTURE

## 2.1 Authentication
| Control | Implementation |
|---------|---------------|
| Password hashing | `bcrypt`, cost=12 (`Hash::make()`) |
| JWT tokens | `tymon/jwt-auth` or `laravel/sanctum` (SPA mode) |
| Token lifetime | 60 min (configurable) |
| Refresh tokens | Rotate on refresh, stored in `personal_access_tokens` |
| Session timeout | Auto-expire after 30 min inactivity |
| Login lockout | 5 failed attempts → 15 min lock (Laravel `RateLimiter`) |
| 2FA | TOTP via `pragmarx/google2fa-laravel` (optional, admin-configurable) |
| Password rules | Min 8 chars, 1 uppercase, 1 digit, 1 symbol, 4 unique chars |

## 2.2 Authorization (RBAC)
| Role | Permissions |
|------|------------|
| **Admin** | All CRUD on all tables, all assemblies, user management, audit log |
| **User** | CRUD on own assembly data, no user management, no audit log |
| **Guest** | Disabled by default |

Gate registration in `AuthServiceProvider`:
```php
Gate::define('manage-members', fn(User $u) => in_array($u->access_level, ['Admin', 'User']));
Gate::define('manage-users', fn(User $u) => $u->access_level === 'Admin');
Gate::define('view-audit', fn(User $u) => $u->access_level === 'Admin');
Gate::define('send-sms', fn(User $u) => !$u->no_access);
```

## 2.3 Data Protection
| Control | Implementation |
|---------|---------------|
| Encryption at rest | PII fields encrypted at app level: `Crypt::encryptString()` for `cell`, `email`, `address` |
| Encryption in transit | TLS 1.2+ enforced, HTTPS-only in production |
| SQL injection | Eloquent ORM (parameterized queries), no raw SQL in event handlers |
| XSS prevention | React auto-escapes, Blade `{{ }}` escaping |
| CSRF | Laravel CSRF token (SPA mode via Sanctum) |
| CORS | `config/cors.php`: only allow frontend origin |
| Secrets management | `.env` file (never committed), rotate quarterly |
| Audit masking | Mask PII in audit logs: `email: j***@example.com` |

## 2.4 POPIA Compliance Checklist
| # | POPIA Condition | Implementation |
|---|----------------|---------------|
| 1 | Accountability | Data Protection Officer designation, privacy policy |
| 2 | Processing limitation | Only process data for stated purpose (church membership) |
| 3 | Purpose specification | Privacy notice on registration form |
| 4 | Further processing limitation | No sharing with third parties without consent |
| 5 | Information quality | Validation rules ensure accurate data |
| 6 | Openness | Published privacy policy, data processing register |
| 7 | Security safeguards | Encryption, access control, audit logging |
| 8 | Data subject participation | DSAR endpoint: `GET /api/v1/members/{id}/data-export`, `DELETE /api/v1/members/{id}/right-to-erasure` |

---

# 3. DEPLOYMENT & OPERATIONS

## 3.1 Environment Configuration
```env
# .env.example
APP_NAME=Braeside
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=braeside
DB_USERNAME=root
DB_PASSWORD=

MAIL_MAILER=smtp
MAIL_HOST=mail.deeperlifersa.org
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=info@fifultracity.co.za
MAIL_FROM_NAME="FIF Ultra City"

SMS_PROVIDER=clickatell
SMS_CLICKATELL_API_KEY=
SMS_CLICKATELL_FROM=FIFUltra
SMS_BULKSMS_TOKEN_ID=
SMS_BULKSMS_TOKEN_SECRET=

QUEUE_CONNECTION=database
SESSION_DRIVER=database
SESSION_LIFETIME=30

JWT_SECRET=           # php artisan jwt:secret
JWT_TTL=60            # minutes
```

## 3.2 Local Dev (XAMPP)
```
1. Install PHP 8.2+, MySQL 8.0, Composer, Node 18+
2. git clone → cd braeside
3. composer install
4. cp .env.example .env → edit DB credentials
5. php artisan key:generate && php artisan jwt:secret
6. php artisan migrate --seed
7. npm install && npm run dev    (Vite dev server)
8. php artisan serve              (Laravel dev server)
9. php artisan queue:work         (process background jobs)
```

## 3.3 Monitoring
| What | Tool | Alert |
|------|------|-------|
| App errors | Laravel Telescope (dev) / Sentry (prod) | Slack on 5xx errors |
| DB uptime | MySQL ping every 5 min | Email on failure |
| SMS delivery | Custom dashboard (track `sms_sent` success rate) | Alert if < 95% |
| Queue health | Laravel Horizon (Redis) or `queue:monitor` | Alert if jobs > 100 pending |

## 3.4 Backup Strategy
- **Database:** `mysqldump` daily at 02:00 AM, retain 30 days
- **Uploads:** Rsync `/storage/app/` to backup location daily
- **Test restore:** Monthly verification

---

# 4. TESTING STRATEGY

## 4.1 Coverage Targets
| Layer | Framework | Target |
|-------|-----------|--------|
| Unit (Services, Models) | Pest/PHPUnit | ≥ 80% |
| Feature (API endpoints) | Laravel Feature Tests | ≥ 80% |
| Frontend (Components) | Vitest + React Testing Library | ≥ 70% |
| E2E (Full workflows) | Laravel Dusk / Playwright | Key happy paths |

## 4.2 Unit Test Example
```php
// tests/Unit/Services/TitheServiceTest.php
it('records tithe and dispatches receipt job', function () {
    Queue::fake();
    $member = Member::factory()->create(['status_level' => 'Active']);
    $user = User::factory()->create(['assembly_id' => $member->assembly_id]);

    $tithe = app(TitheService::class)->recordTithe([
        'member_id' => $member->member_id,
        'amount' => 500.00,
        'date_paid' => '2026-03-09',
        'payment_mode' => 'Cash',
    ], $user);

    expect($tithe->amount)->toBe(500.00);
    expect($tithe->receipt)->toStartWith('RCPT-');
    Queue::assertPushed(SendTitheReceipt::class);
});

it('rejects tithe for suspended member', function () {
    $member = Member::factory()->create(['status_level' => 'Suspended']);
    $user = User::factory()->create();

    app(TitheService::class)->recordTithe([
        'member_id' => $member->member_id,
        'amount' => 100.00,
        'date_paid' => '2026-03-09',
        'payment_mode' => 'EFT',
    ], $user);
})->throws(ValidationException::class);
```

## 4.3 Feature Test Example
```php
// tests/Feature/Api/MemberApiTest.php
it('creates a member with valid data', function () {
    $user = User::factory()->create(['access_level' => 'Admin']);

    $response = $this->actingAs($user)->postJson('/api/v1/members', [
        'name' => 'John',
        'surname' => 'Doe',
        'email' => 'john@test.com',
        'gender' => 'M',
        'dob' => '1990-01-01',
        'membership_type' => 'Full Member',
        'assembly_id' => 1,
    ]);

    $response->assertStatus(201)
        ->assertJsonPath('data.name', 'John')
        ->assertJsonPath('data.surname', 'Doe');
    $this->assertDatabaseHas('people_info', ['email' => 'john@test.com']);
});

it('rejects duplicate email', function () {
    $user = User::factory()->create(['access_level' => 'Admin']);
    Member::factory()->create(['email' => 'exists@test.com']);

    $response = $this->actingAs($user)->postJson('/api/v1/members', [
        'name' => 'Jane', 'surname' => 'Doe', 'email' => 'exists@test.com',
        'gender' => 'F', 'dob' => '1992-05-10',
        'membership_type' => 'Full Member', 'assembly_id' => 1,
    ]);

    $response->assertStatus(422)->assertJsonValidationErrors('email');
});
```

## 4.4 Test Data Seeders
```php
// database/seeders/TestDataSeeder.php
// Creates: 200 members, 500 tithes, 50 pledges, 10 cell groups, 5 assemblies
// Uses Model Factories with Faker for realistic data
// Run: php artisan db:seed --class=TestDataSeeder
```

## 4.5 Mock Services for Testing
- **SMS:** Mock `SmsService` → log instead of sending, verify message content
- **Email:** Laravel `Mail::fake()` → captures sent mails for assertion
- **PDF:** Mock `ReceiptService` → return dummy path
- **Queue:** `Queue::fake()` → assert jobs dispatched without processing

---

# 5. IMPLEMENTATION ROADMAP

| Sprint | Duration | Deliverables |
|--------|----------|-------------|
| **Sprint 1** | 2 weeks | Project setup, auth, user management, RBAC |
| **Sprint 2** | 2 weeks | Member CRUD, geographic hierarchy, lookups |
| **Sprint 3** | 2 weeks | Tithe recording, SMS/email integration, receipts |
| **Sprint 4** | 2 weeks | Pledges, offerings, cell groups |
| **Sprint 5** | 2 weeks | Announcements (bulk SMS), dashboard |
| **Sprint 6** | 2 weeks | Reports, audit log viewer, import/export |
| **Sprint 7** | 1 week | Testing, security hardening, POPIA compliance |
| **Sprint 8** | 1 week | UAT, deployment, data migration |

**Total estimated:** 13 weeks (3.25 months)
