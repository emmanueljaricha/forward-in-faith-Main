# Developer LLM Prompts — Index

**Total: 100 prompts across 9 sprints**

Each prompt is designed for a developer LLM to execute independently. Prompts include: context, step-by-step instructions, acceptance criteria, test requirements, and SDS references.

---

## S0 — Bootstrap (7 prompts) `S0-bootstrap/`
| File | Stories | Description |
|------|---------|-------------|
| S0.1-scaffold-laravel.md | S0.1 | Laravel 11 + React 18 + Vite scaffold |
| S0.2-tailwind-design-system.md | S0.2 | TailwindCSS config, base layout, reusable components |
| S0.3-database-migrations.md | S0.3 | All 59+ database migrations |
| S0.4-ci-pipeline.md | S0.4 | GitHub Actions CI (PHP + Node) |
| S0.5-environment-config.md | S0.5 | .env files + docker-compose |
| S0.6-reference-data-seeders.md | S0.6 | Seeders for all lookup tables |
| S0.7-linting-setup.md | S0.7 | ESLint, Prettier, PHPStan, Pest |

## S1 — Auth & Users (13 prompts) `S1-auth-users/`
| File | Stories | Description |
|------|---------|-------------|
| S1.1-user-login.md | S1.1 | JWT login with lockout |
| S1.2-S1.5-auth-endpoints.md | S1.2–S1.5 | Logout, refresh, change password, forgot/reset, profile |
| S1.6-S1.10-user-management.md | S1.6–S1.10 | Admin user CRUD (list, create, edit, disable, reset) |
| S1.11-S1.13-rbac-ui.md | S1.11–S1.13 | RBAC middleware, login page, user management page |

## S2 — Members (12 prompts) `S2-members/`
| File | Stories | Description |
|------|---------|-------------|
| S2-all-member-stories.md | S2.1–S2.12 | Full member CRUD, lookups, audit service, React pages |

## S3 — Tithes & SMS (11 prompts) `S3-tithes-sms/`
| File | Stories | Description |
|------|---------|-------------|
| S3-all-tithe-stories.md | S3.1–S3.11 | Tithe CRUD, SMS service, receipts, templates, React pages |

## S4 — Pledges & Cell Groups (13 prompts) `S4-pledges-cellgroups/`
| File | Stories | Description |
|------|---------|-------------|
| S4-all-pledge-cellgroup-stories.md | S4.1–S4.13 | Pledges, offerings, cell groups, React pages |

## S5 — Announcements & Dashboard (11 prompts) `S5-announcements-dashboard/`
| File | Stories | Description |
|------|---------|-------------|
| S5-all-announcements-dashboard-stories.md | S5.1–S5.11 | Bulk SMS, delivery tracking, webhooks, dashboard, onboarding |

## S6 — Reports & Import (13 prompts) `S6-reports-import/`
| File | Stories | Description |
|------|---------|-------------|
| S6-all-reports-import-stories.md | S6.1–S6.13 | 5 reports, PDF/Excel engine, audit log, bulk import, async jobs |

## S7 — POPIA & Security (10 prompts) `S7-popia-security/`
| File | Stories | Description |
|------|---------|-------------|
| S7-all-popia-security-stories.md | S7.1–S7.10 | DSAR, erasure, consents, encryption, security hardening |

## S8 — UAT & Deployment (10 prompts) `S8-uat-deployment/`
| File | Stories | Description |
|------|---------|-------------|
| S8-all-uat-deployment-stories.md | S8.1–S8.10 | E2E tests, perf, data migration, monitoring, backup, UAT, docs |
