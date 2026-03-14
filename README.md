# Braeside Church Management System — fif_v3

A modern full-stack rewrite of the Braeside church administration platform, built on **Laravel 12** (API) and **React 18** (frontend), replacing the old legacy PHP codebase.

## Repository Structure

```
fif_v3/
├── braeside/       ← The application (Laravel 12 + React 18 + Vite)
└── docs/           ← Design documents, SDS, sprint plans, gap analysis
```

> **New developer?** Start with [SETUP.md](./SETUP.md) for a step-by-step local dev guide.

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Backend     | PHP 8.2, Laravel 12               |
| Frontend    | React 18, Vite                    |
| Auth        | JWT (tymon/jwt-auth)              |
| Database    | MySQL 8                           |
| Queue       | Laravel Queue (database driver)   |
| PDF         | barryvdh/laravel-dompdf           |
| Testing     | Pest, PHPUnit, Playwright (E2E)   |

## Key Features

- 👥 **Member Management** — Full member lifecycle, cell groups, transfers
- 💰 **Finance** — Tithes, pledges, freewill offerings, receipt generation
- 📢 **Communications** — Bulk announcements via WhatsApp (GreenAPI)
- 📊 **Reporting** — Multi-format BI reports (PDF, CSV, Excel)
- 🔐 **Identity & Access** — JWT auth, role-based access control, audit trails
- 📋 **Sunday Services** — Service recording, attendance, speakers

## Quick Commands

```bash
# Install & setup (first time)
composer install && npm install
cp braeside/.env.example braeside/.env
php artisan key:generate
php artisan jwt:secret
php artisan migrate --seed

# Start dev server
cd braeside && composer run dev

# Run tests
cd braeside && composer run test

# Run E2E tests
cd braeside && npx playwright test
```

See [SETUP.md](./SETUP.md) for the full walkthrough.
