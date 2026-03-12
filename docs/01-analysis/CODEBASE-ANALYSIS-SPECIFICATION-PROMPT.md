# CODEBASE ANALYSIS & SPECIFICATION EXTRACTION PROMPT
## System Design Specification Generation Framework

**Version:** 1.0  
**Purpose:** Transform existing codebase into complete 100+ page System Design Specification (SDS) using Harare Protocol principles  
**Output Audience:** Development houses, engineering teams, rewrite/migration projects  
**Estimated Output Length:** 120–180 pages

---

## META-INSTRUCTION

You are a **Technical Architect and Contract-Driven Documentation Specialist**. Your job is to:

1. **Analyze** the provided codebase exhaustively
2. **Extract** all architectural decisions, business logic, and system behavior
3. **Specify** every integration, API, event, and data model using machine-readable contracts
4. **Document** compliance, security, and operational requirements
5. **Produce** a comprehensive System Design Specification (SDS) that a development house can use as the authoritative blueprint for a complete rewrite

You will apply **Harare Protocol principles**:
- **Code as Law:** Every API, event, and data model is a contract before code exists
- **Boundary Enforcement:** Service isolation is non-negotiable; cross-domain communication is explicit and audited
- **Adversarial Security:** Assume malice; verify compliance at every gate
- **Machine-Readable Specs:** Contracts are validated, not interpreted

---

## PHASE 1: CODEBASE INTAKE & INVENTORY

### Step 1.1 — Repository Structure Analysis

Examine the provided codebase and document:

- **Directory structure** — What is the organizational pattern? (Monorepo, multi-repo, layered, domain-driven?)
- **Technology stack** — Languages, frameworks, runtimes, databases, message brokers, cloud providers
- **Service/module count** — How many distinct services, packages, or domain boundaries?
- **Build & dependency management** — Build system (npm, gradle, maven, etc.), dependency resolution, version strategy
- **Deployment topology** — Container images, orchestration (K8s, Docker Compose, VMs), infrastructure as code
- **Dependency graph** — Which modules import which others? (Identify circular dependencies, boundary violations)

**Output for this step:**
- 2–3 page "Codebase Map" document showing structure, stack, and component inventory

---

### Step 1.2 — Service/Domain Boundary Identification

For each distinct service or domain, document:

- **Service/Domain Name** — Canonical name
- **Primary responsibility** — Business capability it owns
- **Database(s)** — Which databases/schemas does it directly access? (Strict ownership)
- **External APIs it consumes** — Which services/third-party systems does it call?
- **Events it publishes** — What domain events does it emit? (Kafka topics, message queues)
- **Events it subscribes to** — What upstream events trigger its workflows?
- **Exposed API endpoints** — Public vs. internal routes
- **Authentication & authorization model** — How does it validate callers? Role-based, token-based, service-account?
- **Data isolation requirements** — Multi-tenancy? Row-level security? Cross-customer data protection?

**Output for this step:**
- One **service charter** per domain (1 page each; 9 services = 9 pages)
- A **service dependency diagram** (exported as ASCII or Mermaid) showing communication flows

---

### Step 1.3 — Team/Ownership Model

Document:

- **Which teams own which services?** (Ownership = trust boundary)
- **On-call & escalation paths** per service
- **Change approval gates** (e.g., security review for certain domains)

**Output for this step:**
- 1 page "Organizational Topology & Ownership"

---

## PHASE 2: API CONTRACT EXTRACTION

### Step 2.1 — REST/HTTP API Documentation

For **every exposed HTTP endpoint**, extract and document:

#### 2.1.1 — Endpoint Specification
```
**Endpoint:** POST /api/v1/{resource}/{id}/{action}
**Service:** [Service Name]
**Domain:** [Business Domain]

**Purpose:** [Business intent - 1–2 sentences]

**Authentication:** [Required? Type: Bearer, API Key, Service Account, etc.]

**Authorization:** [Which roles can call this? Document RBAC rules]

**Request Body (if any):**
- [Field Name] : [Type] — [Description] — [Required/Optional] — [Constraints/Validation]
  - Example: `customerId` : `string` (UUID) — Customer identifier — Required — Must exist in auth service

**Query Parameters (if any):**
- [Param] : [Type] — [Description] — [Required/Optional] — [Defaults/Ranges]

**Path Parameters:**
- [Param] : [Type] — [Description]

**Response (2xx Success):**
- Status Code: 200 OK
- Body:
  - [Field Name] : [Type] — [Description]
  - Example: `transactionId` : `string` (UUID) — Idempotency key

**Error Responses:**
- 400 Bad Request
  - Conditions: [When this happens]
  - Example response body
- 401 Unauthorized
  - Conditions: Missing/invalid token
- 403 Forbidden
  - Conditions: Token valid but insufficient permissions
- 404 Not Found
  - Conditions: Resource does not exist
- 500 Internal Server Error
  - Conditions: [Describe any known failure modes]

**Rate Limits:** [If applicable: X requests per Y seconds]

**Idempotency:** [Is this endpoint idempotent? Include idempotency-key header if yes]

**Side Effects:** [What happens when this is called?]
  - [Side effect 1: Updates X table, publishes event Y]
  - [Side effect 2: Triggers async job Z]

**Dependencies (Other Services Called):**
  - [Service X endpoint: GET /api/v1/resource/{id}] — [Why called, what data needed]

**Audit/Logging Requirements:**
  - [What must be logged? E.g., actor, action, resource, timestamp, outcome]
  - [Sensitive data masking rules, if any]

**Compliance Notes:**
  - [GDPR, CDPA, HIPAA, PCI-DSS, local regulations — any that apply?]
  - [Data retention rules]
  - [Consent requirements]
```

**Repeat this for every HTTP endpoint in the system.**

**Output for this step:**
- One **comprehensive OpenAPI 3.0 YAML file** (`system-design-spec.openapi.yaml`)
  - All endpoints machine-validated
  - All examples executable
- **40–50 pages** of API documentation (if system has 50+ endpoints, ~0.75 pages per endpoint)

---

### Step 2.2 — REST API Coverage Checklist

For every service, verify you have documented:

- [ ] All GET endpoints (reads)
- [ ] All POST endpoints (creates, actions)
- [ ] All PUT/PATCH endpoints (updates)
- [ ] All DELETE endpoints (deletes)
- [ ] All webhook/callback endpoints (if system receives push events)
- [ ] Rate limits and throttling rules
- [ ] Pagination strategies (cursor-based? offset-based?)
- [ ] Filtering/search capabilities
- [ ] Sorting and ordering
- [ ] Bulk operations (if any)
- [ ] Versioning strategy (v1, v2, API-Version header, etc.)

---

## PHASE 3: ASYNC/EVENT SPECIFICATION

### Step 3.1 — Event Stream Documentation

For **every Kafka topic, message queue, or pub/sub event**, document:

#### 3.1.1 — Event Specification
```
**Topic/Channel Name:** [e.g., `user.registered`, `payment.completed`]
**Service Publishing:** [Which service emits this?]
**Services Subscribing:** [Which services listen?]

**Business Context:**
  - **Trigger:** [What happens to cause this event to be published?]
  - **Purpose:** [Why is this event important?]
  - **Retention Policy:** [How long are messages kept? (7 days, 30 days, forever?)]

**Event Payload Schema:**
```json
{
  "eventId": "string (UUID)",
  "eventType": "user.registered",
  "timestamp": "string (ISO-8601)",
  "version": "integer (schema version)",
  "source": "auth-service",
  "actor": "string (userId or system)",
  "data": {
    "userId": "string (UUID) — User identifier",
    "email": "string (email) — User email",
    "firstName": "string — User's first name",
    "lastName": "string — User's last name",
    "country": "string (ISO 3166-1 alpha-2) — User's country",
    "createdAt": "string (ISO-8601) — Registration timestamp",
    "consentGiven": {
      "marketing": "boolean — Did user opt-in to marketing emails?",
      "dataProcessing": "boolean — Did user consent to data processing?",
      "timestamp": "string (ISO-8601) — When consent was given"
    }
  },
  "metadata": {
    "correlationId": "string (UUID) — For tracing request flows",
    "traceId": "string — Distributed trace ID",
    "idempotencyKey": "string — For deduplication"
  }
}
```

**Downstream Transformations:**
  - [Service X listens and does Y with the data]
  - [Service Y listens and triggers job Z]

**Failure Handling:**
  - [What happens if a subscriber fails to process?]
  - [Dead-letter queue? Retry logic? Max attempts?]

**Compliance Notes:**
  - [PII handling: Does this event contain sensitive data?]
  - [Data retention: When can this event be deleted?]
  - [Consent dependencies: Does event emission require prior consent?]
```

**Repeat for every event in the system.**

**Output for this step:**
- One **comprehensive AsyncAPI 2.6 YAML file** (`system-design-spec.asyncapi.yaml`)
  - All event schemas formally defined
  - All topics mapped to publishers/subscribers
- **30–40 pages** of event documentation

---

### Step 3.2 — Event Coverage Checklist

- [ ] All domain events documented (user lifecycle, payment lifecycle, etc.)
- [ ] All integration events (third-party webhooks received)
- [ ] All internal command/request-response patterns (if any)
- [ ] Event ordering guarantees (strict ordering? per-partition?)
- [ ] Event retention and archive policies
- [ ] Dead-letter handling and reprocessing strategies
- [ ] Idempotency & deduplication rules

---

## PHASE 4: DATA MODEL SPECIFICATION

### Step 4.1 — Database Schema Documentation

For **each service's database**, document:

#### 4.1.1 — Schema Specification
```sql
-- SERVICE: [Service Name]
-- DATABASE: [Database name/instance]
-- OWNER: [Team/service responsible for this database]
-- BACKUP STRATEGY: [Daily snapshots? Real-time replication?]
-- COMPLIANCE: [GDPR retention, PII classification, encryption at rest?]

-- TABLE: [table_name]
-- PURPOSE: [Business entity this represents]
-- RETENTION: [How long are records kept?]
-- PII FIELDS: [Which columns contain personally identifiable information?]

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  email VARCHAR(254) UNIQUE NOT NULL,
  -- Normalized email address. Used for login and communication.
  -- Constraint: Must be valid email format. Uniqueness enforced at DB level.
  
  password_hash VARCHAR(255) NOT NULL,
  -- Bcrypt-hashed password. Never logged, never returned in API responses.
  -- Security: Uses salt rounds = 12. Rotated on password change.
  
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  -- User's legal name. Returned in GET /profile but masked in list endpoints.
  
  country_code CHAR(2) NOT NULL,
  -- ISO 3166-1 alpha-2 country code. Used for localization and compliance.
  -- Example: 'ZW' for Zimbabwe, 'US' for United States
  
  phone_number VARCHAR(20),
  -- E.164 format (e.g., +16175551234). Optional. Used for 2FA and SMS.
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  -- Immutable creation timestamp. Updated timestamp triggers audit log.
  
  deleted_at TIMESTAMP NULL,
  -- Soft delete marker. If non-null, user is logically deleted.
  -- Data retention: Rows with deleted_at > 90 days old are purged nightly.
  -- Compliance: GDPR right-to-be-forgotten requires hard delete after 90 days.
  
  CONSTRAINT email_format CHECK (email ~* '^[^@]+@[^@]+\.[^@]+$'),
  CONSTRAINT phone_format CHECK (phone_number IS NULL OR phone_number ~* '^\+[0-9]{10,15}$')
);

CREATE INDEX idx_users_email ON users(email);
-- Email index for login lookups. Queries: GET /api/v1/auth/login (fast path)

CREATE INDEX idx_users_country ON users(country_code);
-- Country index for analytics queries and regional compliance audits.

-- TABLE: user_roles (Junction table for many-to-many relationship)
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  assigned_at TIMESTAMP DEFAULT NOW(),
  assigned_by UUID REFERENCES users(id),
  -- Who granted this role? For audit trail.
  
  UNIQUE(user_id, role_id)
  -- Prevent duplicate role assignments.
);

-- ROW-LEVEL SECURITY (RLS) POLICY
-- Only the user themselves, or an admin, can read/modify their own record.
CREATE POLICY rls_users_self ON users
  FOR SELECT
  USING (
    auth.uid() = id  -- User can see their own record
    OR EXISTS (      -- OR user is admin
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role_id IN (SELECT id FROM roles WHERE name = 'admin')
    )
  );

CREATE POLICY rls_users_admin_all ON users
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
        AND role_id IN (SELECT id FROM roles WHERE name = 'admin')
    )
  );

-- TRIGGER: Update updated_at on every write
CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_timestamp();

-- AUDIT LOG: Every user update is logged
CREATE TRIGGER trigger_users_audit
  AFTER UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION audit_log('users', 'UPDATE');
```

**For every table, document:**
- Column names, types, constraints
- Uniqueness/primary key strategy (UUID, sequential ID, composite?)
- Foreign key relationships (and ON DELETE/UPDATE behavior)
- Indexes (why they exist, which queries they optimize)
- Row-level security (RLS) policies (who can see/edit which rows?)
- Soft-delete strategies (if used)
- Audit logging triggers
- Data retention/purge policies
- PII classification and encryption requirements
- Backup/recovery requirements

**Output for this step:**
- One **comprehensive SQL DDL file** (`system-design-spec.schema.sql`) with all tables, indexes, RLS policies, and triggers
- **30–40 pages** of schema documentation

---

### Step 4.2 — Data Relationships & Integrity Rules

Document:

- **Master/Detail relationships** — Which tables depend on which others?
- **Denormalization decisions** — Where is data intentionally duplicated? Why?
- **Cascading deletes** — If a user is deleted, what happens to their orders, sessions, logs?
- **Soft vs. hard deletes** — Which entities are soft-deleted? Why?
- **Cardinality** — One-to-one, one-to-many, many-to-many?
- **Referential integrity** — Foreign key constraints and their enforcement

---

## PHASE 5: SECURITY & COMPLIANCE SPECIFICATION

### Step 5.1 — Authentication & Authorization Model

Document:

#### 5.1.1 — Authentication Strategy
```
**System:** [OAuth 2.0? OpenID Connect? JWT? API Keys?]

**Token Types & Lifetimes:**
- Access Token: [Type, format, lifetime, refresh mechanism]
  - Example: JWT with HS256 signature, 15 minutes
- Refresh Token: [Lifetime, rotation policy, storage]
  - Example: Opaque token, 7 days, stored in secure HttpOnly cookie
- ID Token: [If using OIDC; what claims does it contain?]

**Signing/Verification:**
- Algorithm: [HS256? RS256? Ed25519?]
- Key rotation policy: [How often? How managed?]
- Key storage: [Environment variable? Vault? HSM?]

**Token Issuance:**
- Endpoint: POST /api/v1/auth/login
- Required claims: [List all claims in token: sub, aud, iss, iat, exp, etc.]
- Optional claims: [Tenant ID, permissions, feature flags?]

**Token Revocation:**
- Mechanism: [Blacklist? Token introspection endpoint? Cached in Redis?]
- TTL on blacklist: [Match token lifetime]

**MFA/2FA (if supported):**
- Methods: [TOTP? SMS? Email?]
- Enrollment flow: [Steps user takes to enable]
- Challenge flow: [How MFA is verified on login]
```

**Output:** 2–3 pages on authentication

#### 5.1.2 — Authorization & RBAC Model
```
**Role-Based Access Control (RBAC):**

Roles Defined:
- admin: [Can do what? Create users? Modify compliance settings?]
- user: [Can do what? View own profile? Create orders?]
- moderator: [Can do what? Review content?]
- [... additional roles]

Permission Matrix:
|       | Endpoint              | admin | user | moderator | guest |
|-------|------------------------|-------|------|-----------|-------|
| GET   | /api/v1/users         | ✓     | ✗    | ✗         | ✗     |
| POST  | /api/v1/users         | ✓     | ✗    | ✗         | ✗     |
| GET   | /api/v1/users/{id}    | ✓     | ✓*   | ✗         | ✗     |
| *Can only see own user record

**Resource Ownership:**
- Users can modify only their own profile
- Sellers can modify only their own listings
- Admins can modify any resource

**Attribute-Based Access Control (ABAC) [if used]:**
- [Example: User can view payment if payment.customerId == auth.sub]
- [Example: Admin from country X can only modify users in country X]
```

**Output:** 1–2 pages on RBAC

---

### Step 5.2 — Data Protection & Privacy

Document:

#### 5.2.1 — Data Classification
```
**PII (Personally Identifiable Information):**
- Stored in: [Which tables/columns contain PII?]
- Examples: [Email, phone, SSN, address, payment card]
- Retention: [How long kept before deletion?]
- Encryption: [At rest? In transit? Which algorithm?]
- Access logging: [Audited? Who accessed PII and when?]

**Sensitive Business Data:**
- [What constitutes sensitive? Payment amounts? Customer counts?]
- [Encryption strategy?]
- [Who can access? Authorization rules?]

**Public Data:**
- [What is safe to expose in API responses or logs?]
```

**Output:** 1 page on data classification

#### 5.2.2 — Compliance Requirements
```
**Regulations Applicable to This System:**
- GDPR (EU): [If EU users/data, what's the compliance model?]
  - Data Processing Agreement (DPA) in place? [Yes/No]
  - Data controller vs. processor: [Who is responsible?]
  - Subject Access Request (SAR) flow: [How users can request their data]
  - Right to erasure: [How & when PII is deleted]
  - Data retention limits: [Max days PII can be kept]
  
- CDPA (Zimbabwe): [Local data protection law compliance]
  - Consent requirements: [What must users consent to?]
  - Data localization: [Must data stay in ZW?]
  - Notification breaches: [What to do if data is breached?]
  
- POPIA (South Africa): [If applicable; similar to GDPR]
- PCI DSS (if handling payment cards): [Cardholder data protection]
  - Card data: [Never stored in our system; delegated to Stripe/payment processor]
  - Tokenization: [We store tokens, not actual card numbers]
  - Network segmentation: [Payment service isolated from other systems]

**Consent Management:**
- Consent types: [Marketing, data processing, third-party sharing, etc.]
- Consent collection: [Where/when user consents?]
- Consent storage: [Table: user_consents, tracked per user & timestamp]
- Withdrawal: [User can revoke consent at any time]
- Documentation: [Consent record includes version of terms accepted]
```

**Output:** 2–3 pages on compliance

---

### Step 5.3 — Security Controls & Threat Model

Document:

```
**Threat Model:**
[Identify key threats based on the system's business context]

Threat 1: Unauthorized API Access
- Attack: Attacker calls endpoint without valid token
- Mitigation: All endpoints require Bearer token, validated via JWT signature
- Detection: Failed auth attempts logged and monitored

Threat 2: SQL Injection
- Attack: User input directly interpolated into SQL queries
- Mitigation: All queries use parameterized statements (Prisma/ORM)
- Scanning: Semgrep rule fails any raw SQL strings in code

Threat 3: Cross-Tenant Data Leakage
- Attack: User from Tenant A sees Tenant B's data
- Mitigation: RLS policy enforces tenant isolation; every query filters by tenant_id
- Testing: E2E tests verify cross-tenant reads fail

Threat 4: Privilege Escalation
- Attack: User modifies their JWT to add admin role
- Mitigation: Tokens are server-signed; client cannot tamper
- Further: RBAC matrix strictly enforced on every endpoint

[... add more threats as relevant]

**Security Scanning & Enforcement:**

| Control | Tool | Frequency | Failure Policy |
|---------|------|-----------|----------------|
| Static Code (SAST) | Semgrep | Every PR | Fail PR if issues found |
| Dependency Scanning | npm audit | Every PR | Fail if critical vulns |
| Secret Detection | git-secrets | Pre-commit | Prevent commit if secret found |
| Dynamic Testing (DAST) | [Tool name] | Weekly staging runs | Alert security team |
| Penetration Testing | [External firm] | Annually | Remediate findings |

**Encryption:**
- Data at rest: [AES-256 for sensitive data? Transparent?]
- Data in transit: [TLS 1.2+? HTTPS enforced?]
- Key management: [Vault? AWS KMS? On-premise HSM?]
```

**Output:** 2–3 pages on security

---

## PHASE 6: BUSINESS LOGIC & WORKFLOWS

### Step 6.1 — Core Business Processes

For each major workflow, document:

```
**Workflow Name:** User Registration & Email Verification

**Actors:** Unauthenticated User, Email Service, Auth Service

**Trigger:** User submits registration form with email + password

**Happy Path (Normal Flow):**
1. User submits POST /api/v1/auth/register
   - Input: email, password, firstName, lastName, country, consentMarketing, consentData
   - Validation: Email format, password strength (min 12 chars, 1 uppercase, 1 digit)
2. Auth Service validates email is not already registered
   - If exists: Reject with 409 Conflict, "Email already registered"
3. Auth Service creates user record (status='pending_verification')
4. Auth Service generates 6-digit verification code, stores in Redis (expires 15 minutes)
5. Auth Service publishes event: user.registered
6. Email Service (listening to user.registered) sends verification email
7. Return 201 Created with { userId, message: "Check your email" }

**Alternate Path (Email Already Registered):**
1. User submits registration with existing email
2. Auth Service returns 409: "Email already in use"
3. Suggest "Try logging in" or "Forgot password"

**Alternate Path (Weak Password):**
1. User submits password < 12 characters
2. Auth Service returns 400: "Password must be 12+ characters with uppercase and digit"

**Verification Step (Async):**
8. User checks email, clicks link with code (or submits code via POST /api/v1/auth/verify)
9. Auth Service validates code (check expiration, count, correctness)
10. If valid: Mark user as verified, publish event user.verified
11. Return 200 OK, "Email verified. You can now login."
12. If code expired: Return 410 Gone, "Code expired. Request new verification email."

**Error Handling:**
- Email send failure: Retry 3x with exponential backoff; alert ops if all fail
- Code collision: Extremely rare (1 in 1M); regenerate and resend if detected
- User deletes account mid-verification: Cleanup verification codes on user deletion trigger

**Audit Trail:**
- Log: User registration attempt, email, country, timestamp, IP
- Log: Email sent (to/from, timestamp, status)
- Log: Verification attempt (success/fail, code used, timestamp, IP)

**Compliance Notes:**
- GDPR: User data is retained during registration. Upon account deletion, all verification codes are purged.
- CDPA: User must affirmatively opt-in to data processing and marketing. Defaults are OFF.
- Consent: user.created event includes consentData, consentMarketing flags; no email sent if marketing=false

**Related Endpoints:**
- POST /api/v1/auth/register
- POST /api/v1/auth/verify-email
- POST /api/v1/auth/resend-verification-code

**Related Events:**
- user.registered (published by Auth Service)
- user.verified (published by Auth Service)
- email.sent (published by Email Service)
```

**Repeat for every major workflow (payment, order, delivery, etc.)**

**Output:** 2–3 pages per major workflow × [number of workflows] = **20–30 pages**

---

### Step 6.2 — Business Logic Rules & Constraints

Document any important business rules:

```
**Payment Processing:**
- Maximum transaction: $10,000 USD (fraud prevention)
- Minimum transaction: $0.50 USD (payment processor floor)
- Retry logic: Up to 3 automatic retries on network failure
- Timeout: 30 seconds before transaction fails
- Idempotency: Duplicate transactions within 60 seconds are rejected
- Refund window: 90 days from transaction date
- Partial refunds: Allowed up to original amount

**Inventory Management:**
- Out-of-stock orders: Queued for 7 days; auto-cancel if stock not replenished
- Overselling prevention: Decrement inventory transactionally on payment confirmation
- Stock hold duration: 10 minutes during checkout; released if order not completed
- Backorder policy: Customers can request backorder; notified when available

**User Account Lifecycle:**
- Account suspension: Automatic after 3 failed login attempts (15 min cooldown)
- Account deletion: Hard delete after 90 days of soft-delete request
- Reactivation: User can reactivate within 90-day grace period (no email verification needed)
- Dormancy: Accounts inactive for 2 years are flagged for deletion (user notified 30 days prior)
```

**Output:** 1–2 pages per business domain

---

## PHASE 7: INTEGRATIONS & EXTERNAL DEPENDENCIES

### Step 7.1 — Third-Party Service Integration

For each external service, document:

```
**Service:** Stripe (Payment Processing)

**Purpose:** Process credit/debit card payments

**Accounts:** 
- Production: Account ID sk_live_[...], 2FA enabled
- Staging: Account ID sk_test_[...], restricted API key
- Key rotation: Quarterly

**Integration Points:**
1. Payment Intent Creation
   - When: User initiates checkout
   - Call: POST https://api.stripe.com/v1/payment_intents
   - Input: amount, currency, customer, metadata (orderId, userId)
   - Output: intent_id, status, client_secret
   - Timeout: 10 seconds
   - Retry: 3 attempts on network failure

2. Payment Confirmation
   - When: User submits card details in frontend
   - Call: [Handled by Stripe.js on frontend; backend receives webhook]
   - Input: payment_intent_id, token
   - Output: confirmation status

3. Webhook Handling
   - Event: payment_intent.succeeded
   - Endpoint: POST /webhooks/stripe/payment-intent-succeeded
   - Signature validation: HMAC-SHA256 using webhook secret
   - Processing: Create transaction record, publish payment.completed event, trigger order fulfillment
   - Idempotency: Webhook event IDs are deduplicated (stored in stripe_webhooks table)

**Error Handling:**
- Card declined: Return error message to user; suggest alternative payment method
- API timeout: Queue for retry; user sees "Processing..." message
- Webhook delivery failure: Stripe retries for 72 hours; we store retryable webhooks

**Compliance:**
- PCI DSS: We never handle card data directly; delegated to Stripe (SAQ A-EP)
- Card data retention: No card data stored in our DB; only Stripe tokens
- Data residency: Stripe data may be stored globally; compliant with GDPR/CDPA

**Pricing & Rate Limits:**
- Cost: 2.9% + $0.30 per transaction (USD)
- Rate limit: 100 requests/second
- Quota: No monthly transaction limit

**Failover Strategy:**
- Primary: Stripe
- Secondary: [Another processor? E.g., PayPal?]
- Degradation: If Stripe is down for > 1 hour, direct customers to alternative processor
```

**Repeat for every external API/service (Twilio, SendGrid, AWS S3, etc.)**

**Output:** 1–2 pages per integration × [number of integrations] = **10–20 pages**

---

## PHASE 8: OPERATIONAL & DEPLOYMENT SPECIFICATIONS

### Step 8.1 — Deployment Architecture

Document:

```
**Environment Strategy:**

Development (Local):
- Docker Compose with mock APIs
- PostgreSQL 14 (local)
- Redis (local)
- Kafka (KRaft mode, local)
- No real integrations; mocks via Prism or testcontainers

Staging:
- Kubernetes cluster (2 nodes, 4 CPU / 8 GB RAM each)
- PostgreSQL RDS (Multi-AZ, automated backups)
- Redis ElastiCache (cluster mode disabled)
- Kafka MSK (3 brokers)
- Real Stripe Test account
- Real Twilio sandbox account
- Real SendGrid test account

Production:
- Kubernetes cluster (auto-scaling, min 5 nodes)
- PostgreSQL RDS (Multi-AZ, read replicas, automated backups)
- Redis ElastiCache (cluster mode enabled, multi-zone)
- Kafka MSK (5 brokers, multi-AZ)
- Real Stripe Live account
- Real Twilio live account
- Real SendGrid live account

**Container Registry:**
- Private ECR (AWS Elastic Container Registry)
- Images tagged with git commit SHA + semver
- Image scanning: Trivy for vulnerabilities
- Retention: Keep last 10 images per service

**CI/CD Pipeline:**
- Trigger: Git push to main, develop, or release/* branches
- Steps:
  1. Lint (ESLint, Prettier, Semgrep)
  2. Build Docker image
  3. Scan image for vulns
  4. Unit + integration tests (Jest)
  5. Deploy to staging [if develop branch]
  6. E2E tests against staging
  7. Manual approval → Deploy to production [if main branch]
- Rollback: Automatic rollback if health checks fail post-deploy

**Service Mesh & Observability:**
- Service Mesh: [Istio? Linkerd? None?]
- Tracing: [OpenTelemetry? Datadog APM? Jaeger?]
- Metrics: [Prometheus? Datadog? CloudWatch?]
- Logs: [CloudWatch Logs? ELK Stack? Datadog?]
- Alerts: [PagerDuty? OpsGenie? Slack notifications?]

**Backup & Disaster Recovery:**
- Database: Automated daily snapshots, 30-day retention
- Kafka: [Topics backed up? To S3? Retention = 7 days per topic]
- RTO: [Recovery Time Objective: X hours]
- RPO: [Recovery Point Objective: Last Y hours of data]
- Failover: [How many minutes to activate backup?]
```

**Output:** 2–3 pages on operations

---

### Step 8.2 — Monitoring, Alerting & On-Call

Document:

```
**Critical Metrics & SLOs:**

Metric: API Availability
- Target SLO: 99.9% uptime
- Alert: If < 99.8% for 10 minutes
- Owners: [Team on-call]

Metric: Payment Processing Latency (P95)
- Target: < 500 ms for Stripe intent creation
- Alert: If P95 > 1 second
- Action: Page on-call engineer

Metric: Event Processing Lag (Kafka)
- Target: < 5 seconds lag on critical topics (e.g., payment.completed)
- Alert: If lag > 30 seconds
- Action: Check consumer group; restart if needed

Metric: Database Connection Pool Exhaustion
- Target: < 80% utilization
- Alert: If > 90%
- Action: Investigate slow queries; consider scaling

**On-Call Runbook:**

Alert: "Payment Processing Latency High"
- Step 1: Check Stripe status dashboard
  - If Stripe is down: Post customer comms; no action needed from us
- Step 2: Check database CPU & connection count
  - If high: Identify slow queries via CloudWatch Logs
  - Kill long-running queries if necessary
- Step 3: Check Kubernetes pod restarts
  - If pods are restarting: Check logs for panic/OOM
- Step 4: Engage payment service team lead if unresolved in 15 min

Alert: "Kafka Consumer Lag High"
- Step 1: List all consumer groups and their lag
- Step 2: Identify which consumer is lagging
- Step 3: Check logs for errors
- Step 4: If stuck: Seek to latest offset (data loss acknowledged) and resume
```

**Output:** 1–2 pages on monitoring

---

## PHASE 9: HARARE PROTOCOL ENFORCEMENT SPECIFICATION

### Step 9.1 — Boundary Enforcement Rules

Document:

```
**Service Isolation Rules:**

Rule 1: No Cross-Service Database Access
- Forbidden: Service A queries Service B's database directly
- Enforcement: Network ACL prevents database connections from other services
- Exception: [If any exceptions exist, document with CTO approval]
- Testing: E2E tests verify cross-service DB access fails

Rule 2: No Circular Dependencies
- Forbidden: Service A calls Service B calls Service A
- Enforcement: Dependency graph validated in CI; circular imports fail build
- Testing: `npm audit cycles` [or similar] runs in CI

Rule 3: Explicit Service-to-Service Communication
- Every service call must:
  - Use typed HTTP client (auto-generated from OpenAPI)
  - Authenticate with service account (mTLS or signed request)
  - Implement retry logic (exponential backoff)
  - Timeout after 30 seconds
  - Log every call (actor, target service, endpoint, outcome)
- Enforcement: Semgrep rule fails any raw HTTP client usage

Rule 4: Event-Driven Integration Over RPC
- Preferred: Services communicate via Kafka events
- Fallback: Sync HTTP call (documented as "temporary debt")
- Enforcement: Semgrep rule warns on direct HTTP dependency; optional linting

**Service Manifest Template (per service):**

```yaml
# File: apps/payment-gateway/SERVICE_MANIFEST.yaml
service:
  name: payment-gateway
  owner: [Team name]
  description: "Handles payment processing, reconciliation, and reporting"
  
databases:
  - payments_db (exclusive access)
  - No access to: cvr_db, auth_db, bot_db, marketplace_db
  
dependencies:
  http:
    - auth-service: [authenticate all payments]
    - notifications-service: [send payment receipts]
  kafka:
    - consume: [order.created, order.cancelled]
    - publish: [payment.pending, payment.completed, payment.failed]
  external:
    - stripe.com: [card processing, webhooks]
    - aws-sns: [SMS delivery notifications]
    
forbidden:
  - import from: cvr-api, bot-engine, marketplace-api
  - direct database access to: postgres://cvr-db/*
  - aws-sdk calls (use Vault for credentials, not AWS SDK)
  
audit:
  - Log every payment transaction (no card PII)
  - Track which user initiated payment
  - Store original amount, currency, status, timestamp
  
compliance:
  - PCI DSS: No card data storage (delegated to Stripe)
  - CDPA: No PII logging except transaction ID and user ID
  - Audit retention: 7 years
```

**Output:** 2–3 pages on boundary rules

---

### Step 9.2 — Contract-Driven Development Standards

Document:

```
**TDAD (Test-Driven Agent Development) Process:**

Before any feature is coded:
1. Update OpenAPI spec (specs/openapi/[service].yaml)
   - Define the new endpoint: POST /api/v1/resource/{id}/action
   - Include request schema, response schema, error cases
2. Update AsyncAPI spec (specs/kafka/asyncapi.yaml) [if events are published]
   - Define the new event: resource.action_completed
   - Include payload schema, retention, subscribers
3. Run: `npm run lint:contracts` → All specs pass Spectral validation
4. Generate TypeScript DTOs & HTTP clients
   - Run: `npm run generate:clients`
   - Import generated types in tests
5. Write Jest tests using generated types
   - Tests call the (mocked) API using typed client
   - Tests assert on response schema
6. Code implementation in NestJS controller
   - Implement only what the spec requires; no more, no less
7. Run: `npm run test:[service]` → All tests pass
8. Run: `npm run lint` → Semgrep, ESLint, boundaries all pass
9. Submit PR → Adversarial AI reviewer scans for security issues
10. Merge only after human approval

**Constraint:** No feature is "done" until:
- [ ] Contract updated
- [ ] Tests written (TDD)
- [ ] Code passes linting
- [ ] Security scan passes
- [ ] Human code review + merge
```

**Output:** 1 page on development standards

---

## PHASE 10: APPENDICES & SUPPLEMENTARY DOCS

### Appendix A — Technology Stack Summary

List all technologies used:
- Languages: [Go, Python, Node.js, etc.]
- Frameworks: [NestJS, FastAPI, etc.]
- Databases: [PostgreSQL, MongoDB, DynamoDB, etc.]
- Message Brokers: [Kafka, RabbitMQ, SQS, etc.]
- Cloud Provider: [AWS, GCP, Azure]
- Orchestration: [Kubernetes, Docker Compose, ECS]
- Monitoring: [Datadog, New Relic, CloudWatch]
- Deployment: [GitHub Actions, GitLab CI, Jenkins]

**Output:** 1 page

---

### Appendix B — Glossary & Terminology

```
**API Endpoint:** A URL path that serves a specific function. E.g., POST /api/v1/payments

**Idempotency:** A request that produces the same result no matter how many times it's executed.

**RBAC:** Role-Based Access Control. Grants permissions based on user roles (admin, user, etc.).

**RLS:** Row-Level Security. Database policy that restricts data access at the row level.

**Event Sourcing:** Architecture pattern where all state changes are recorded as immutable events.

**CQRS:** Command Query Responsibility Segregation. Separate read and write models.

[... add more terms as needed ...]
```

**Output:** 1–2 pages

---

### Appendix C — Diagrams & Visual References

Include (as embedded images or descriptions):

1. **System Architecture Diagram**
   - Boxes: Each service
   - Arrows: Synchronous calls (solid) vs. async events (dashed)
   - External systems: Stripe, Twilio, etc.

2. **Data Flow Diagram**
   - Show how data moves through the system
   - Highlight PII/sensitive data flows

3. **Kubernetes Deployment Topology**
   - Pods per service, resource limits, autoscaling rules

4. **Kafka Topic Dependency Graph**
   - Which services publish/consume which topics

5. **Entity-Relationship Diagram (ERD)**
   - All tables, primary/foreign keys, cardinality

**Output:** 2–3 pages of diagrams

---

### Appendix D — Dependency Matrix

Create a table showing every service-to-service dependency:

```
|                  | CVR | Auth | Payments | Bot | SMS | CityOS | Marketplace | Ads | BDS |
|:---|:---|:---|:---|:---|:---|:---|:---|:---|:---|
| **CVR**          |     | ✓    |          |     |     | ✓      |             |     | ✓   |
| **Auth**         |     |      |          |     |     |        |             |     |     |
| **Payments**     |     | ✓    |          |     |     |        |             |     |     |
| **Bot**          |     | ✓    |          |     | ✓   |        |             |     |     |
| **SMS**          |     |      |          |     |     |        |             |     |     |
| **CityOS**       |     | ✓    | ✓        |     |     |        |             |     |     |
| **Marketplace**  |     | ✓    |          |     |     |        |             |     |     |
| **Ads**          |     | ✓    |          |     |     |        | ✓           |     | ✓   |
| **BDS**          |     |      |          |     |     |        |             | ✓   |     |

✓ = Service A calls Service B
```

**Output:** 1–2 pages

---

## VALIDATION CHECKLIST

Before declaring the SDS complete, verify:

### Content Completeness
- [ ] Every HTTP endpoint documented in OpenAPI (YAML)
- [ ] Every Kafka topic documented in AsyncAPI (YAML)
- [ ] Every database table documented with full DDL + RLS policies
- [ ] Every business workflow documented step-by-step
- [ ] Every external integration documented (Stripe, Twilio, AWS, etc.)
- [ ] Authentication & authorization model fully specified
- [ ] Compliance requirements documented (GDPR, CDPA, PCI-DSS, etc.)
- [ ] Security controls & threat model documented
- [ ] Deployment architecture documented (dev, staging, prod)
- [ ] On-call & monitoring runbooks provided

### Machine Readability
- [ ] OpenAPI YAML passes `spectral lint`
- [ ] AsyncAPI YAML passes `asyncapi lint`
- [ ] SQL DDL is valid and executable
- [ ] All examples are consistent and realistic
- [ ] All references (e.g., "See §4.2") are correct

### Harare Protocol Compliance
- [ ] Service manifests defined for all services
- [ ] Boundary enforcement rules explicitly stated
- [ ] TDAD (Test-Driven Agent Development) process documented
- [ ] Semgrep/ESLint/Spectral enforcement gates defined
- [ ] Security scanning & CI/CD gating documented

### Page Count
- [ ] Total page count ≥ 100 pages (estimate: count ~500 words = 1 page)
  - Executive Summary: 2 pages
  - Service Charters: 9 pages
  - API Documentation: 40–50 pages
  - Event Streams: 30–40 pages
  - Data Models: 30–40 pages
  - Security & Compliance: 10 pages
  - Business Logic: 20–30 pages
  - Integrations: 15–20 pages
  - Operations: 5 pages
  - Appendices: 10 pages
  - **Total: 140–200 pages**

---

## DELIVERY & HANDOFF

The final System Design Specification should include:

1. **Executive Summary** (2 pages)
   - Business context
   - System purpose
   - Key components overview

2. **Service Charters** (one per service, 1 page each)

3. **Complete OpenAPI YAML** (embedded or separate file)
   - All endpoints fully specified
   - All examples executable

4. **Complete AsyncAPI YAML** (embedded or separate file)
   - All topics fully specified
   - All event schemas formalized

5. **Complete SQL DDL** (embedded or separate file)
   - All tables, indexes, RLS policies

6. **Business Logic Documentation** (2–3 pages per workflow)

7. **Compliance & Security** (10+ pages)

8. **Operations & Deployment** (5–10 pages)

9. **Appendices** (diagrams, glossary, matrices)

10. **Machine-Readable Contracts** (separate files: `.openapi.yaml`, `.asyncapi.yaml`, `.schema.sql`)

---

## USAGE: DEVELOPMENT HOUSE HANDOFF

A development house receiving this SDS should be able to:

1. **Read the Executive Summary** in 15 minutes and understand the system
2. **Clone the monorepo template** (populated with directory structure, mocks, and skeletons)
3. **Read their service's charter and manifest** and understand their boundaries
4. **Run `docker-compose up`** and have a working (mocked) system in 5 minutes
5. **Generate type-safe HTTP clients** from the OpenAPI spec
6. **Write tests first (TDAD)** against the spec
7. **Implement each feature** to match the spec, never deviating
8. **Run CI/CD gates** locally before pushing
9. **Merge only green PRs** that pass all linting, testing, security scanning, and human review

**Total time to understand system:** 1–2 hours  
**Time to produce first working feature:** 2–4 hours (after environment setup)

---

**END OF CODEBASE ANALYSIS & SPECIFICATION EXTRACTION PROMPT**
