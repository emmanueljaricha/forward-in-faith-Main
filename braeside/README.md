# Braeside Church Management System

A modern rewrite of the Braeside church administration platform, built on **Laravel 12 + React 18**.

## Features

- 👥 **Member Management** — Full member lifecycle, cell groups, geographic hierarchy
- 💰 **Finance** — Tithes, pledges, freewill offerings, PDF receipts
- 📢 **Communications** — Bulk announcements via WhatsApp (GreenAPI integration)
- 📊 **Reporting** — BI reports in PDF, CSV, and Excel formats
- 🔐 **Identity & Access** — JWT auth, role-based access control, POPIA-compliant audit trails
- 📋 **Sunday Services** — Service recording, attendance tracking, speaker management

## Quick Start

See [../SETUP.md](../SETUP.md) for the full step-by-step guide.

```bash
composer install && npm install
cp .env.example .env
php artisan key:generate && php artisan jwt:secret
# Create MySQL database named 'braeside', then:
php artisan migrate --seed
composer run dev
```

App runs at: **http://127.0.0.1:8000**

## Tech Stack

| Layer    | Technology                              |
|----------|-----------------------------------------|
| Backend  | PHP 8.2, Laravel 12, JWT Auth           |
| Frontend | React 18, Vite, Axios                  |
| Database | MySQL 8                                 |
| Queue    | Laravel Queue (database driver)         |
| PDF      | barryvdh/laravel-dompdf                |
| Testing  | Pest, PHPUnit, Playwright (E2E)         |

## Available Scripts

| Command | Description |
|---------|-------------|
| `composer run dev` | Start all dev services (server + queue + vite + logs) |
| `composer run test` | Run PHP unit and feature tests |
| `npx playwright test` | Run E2E browser tests |
| `php artisan migrate --seed` | Apply migrations and seed reference data |
| `php artisan migrate:fresh --seed` | Wipe and rebuild DB (⚠️ destroys data) |
