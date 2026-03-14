# Forward in Faith Setup Guide

> Step-by-step local development setup. Follow every step in order and you'll be up and running in under 10 minutes.

---

## Prerequisites

Install these tools **before** anything else. Click each link for the official installer.

| Tool | Minimum Version | Download |
|------|----------------|----------|
| **PHP** | 8.2+ | [windows.php.net](https://windows.php.net/download/) |
| **Composer** | 2.x | [getcomposer.org](https://getcomposer.org/download/) |
| **Node.js** | 18+ | [nodejs.org](https://nodejs.org/) |
| **MySQL** | 8.0+ | [dev.mysql.com/downloads](https://dev.mysql.com/downloads/installer/) |
| **Git** | Any | [git-scm.com](https://git-scm.com/downloads) |

**Verify your installs** by running these in a terminal:
```bash
php -v          # Should say PHP 8.2.x or higher
composer -V     # Should say Composer version 2.x
node -v         # Should say v18.x or higher
npm -v          # Should say 9.x or higher
mysql --version # Should say 8.x
git --version   # Should say 2.x
```

> [!TIP]
> On Windows, use **Git Bash** or **PowerShell** for all commands. Command Prompt may behave differently.

---

## Step 1 — Clone the Repository

```bash
git clone <your-repo-url> Forward in Faith-app
cd Forward in Faith-app
```

> Replace `<your-repo-url>` with the actual GitHub/GitLab URL.

---

## Step 2 — Install PHP Dependencies

```bash
cd Forward in Faith
composer install
```

This downloads all Laravel packages into `Forward in Faith/vendor/`. It may take 1–2 minutes.

---

## Step 3 — Install JavaScript Dependencies

Still inside the `Forward in Faith/` folder:

```bash
npm install
```

This downloads all frontend packages into `Forward in Faith/node_modules/`.

---

## Step 4 — Set Up Your Environment File

```bash
cp .env.example .env
```

> On Windows PowerShell use: `copy .env.example .env`

Now open `.env` in any text editor and fill in these values:

```env
APP_NAME=Forward in Faith
APP_ENV=local
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=Forward in Faith        ← name of the MySQL database you'll create in Step 6
DB_USERNAME=root            ← your MySQL username
DB_PASSWORD=                ← your MySQL password (blank if none set)

MAIL_MAILER=log             ← leave as 'log' for local dev (emails go to storage/logs)

# WhatsApp integration (leave blank unless you have a GreenAPI account)
GREEN_API_INSTANCE_ID=
GREEN_API_TOKEN=
```

> [!NOTE]
> Leave everything else as-is for a local dev setup. You only **need** to change the `DB_*` values and optionally `APP_URL`.

---

## Step 5 — Generate Application Keys

Run these two commands in order:

```bash
php artisan key:generate
```
This fills in `APP_KEY` in your `.env` — required by Laravel for encryption.

```bash
php artisan jwt:secret
```
This fills in `JWT_SECRET` in your `.env` — required for login tokens.

> [!IMPORTANT]
> Never share or commit these keys. They are already in `.gitignore` and will not be pushed to git.

---

## Step 6 — Create the Database

Open MySQL (login with `mysql -u root -p`) and run:

```sql
CREATE DATABASE Forward in Faith CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

The database name must match the `DB_DATABASE` value you set in your `.env`.

---

## Step 7 — Run Migrations & Seed Reference Data

```bash
php artisan migrate --seed
```

This creates **all 59+ tables** and populates reference data (countries, provinces, membership types, etc.).

> [!TIP]
> If you see a connection error, double-check your `DB_HOST`, `DB_PORT`, `DB_USERNAME`, and `DB_PASSWORD` in `.env`.

---

## Step 8 — Start the Dev Server

```bash
composer run dev
```

This single command starts **four processes simultaneously**:
- 🌐 Laravel PHP server at `http://127.0.0.1:8000`
- ⚡ Vite dev server (React frontend hot-reload)
- 🔧 Queue worker (for background jobs like WhatsApp sends)
- 📋 Pail log viewer (real-time logs in terminal)

**Leave this terminal window running.** Open a new terminal for any other commands.

---

## Step 9 — Open the App

Navigate to: **[http://127.0.0.1:8000](http://127.0.0.1:8000)**

You should see the Forward in Faith login screen. 🎉

---

## Step 10 — Create Your First Admin User

```bash
php artisan tinker
```

Then inside tinker, paste this (update the values):

```php
\App\Models\User::create([
    'name'     => 'Admin User',
    'email'    => 'admin@Forward in Faith.local',
    'password' => bcrypt('password123'),
]);
exit
```

Log in at `http://127.0.0.1:8000` with those credentials.

---

## Running Tests

### PHP Unit / Feature Tests

```bash
composer run test
```

### End-to-End Tests (Playwright)

First, install Playwright browsers (one-time):
```bash
npx playwright install
```

Then run:
```bash
npx playwright test
```

View the HTML report:
```bash
npx playwright show-report
```

---

## Common Problems & Fixes

| Problem | Fix |
|---------|-----|
| `SQLSTATE[HY000] [1045] Access denied` | Wrong `DB_USERNAME` or `DB_PASSWORD` in `.env` |
| `Class "App\Models\User" not found` | Run `composer dump-autoload` |
| `jwt-auth` key error on login | Run `php artisan jwt:secret` |
| Vite assets not loading | Run `npm install` then restart `composer run dev` |
| `php artisan migrate` fails with table exists | Run `php artisan migrate:fresh --seed` (⚠️ wipes data) |
| WhatsApp messages not sending | Leave `GREEN_API_*` blank in `.env` — messages go to log file |
| Port 8000 in use | Run `php artisan serve --port=8001` instead |

---

## Project Structure (Quick Reference)

```
Forward in Faith/
├── app/
│   ├── Http/Controllers/Api/V1/    ← API controllers
│   ├── Models/                     ← Eloquent models
│   ├── Services/                   ← Business logic (GreenAPI, etc.)
│   └── Jobs/                       ← Background jobs (announcements)
├── database/
│   ├── migrations/                 ← All DB schema migrations
│   └── seeders/                    ← Reference data seeders
├── resources/
│   └── js/                         ← React frontend source
├── routes/
│   └── api.php                     ← All API routes
├── tests/
│   ├── Feature/                    ← PHPUnit feature tests
│   └── e2e/                        ← Playwright E2E tests
└── docs/                           ← Design docs & sprint plans
```

---

## Need Help?

- Laravel docs: [laravel.com/docs/12.x](https://laravel.com/docs/12.x)
- JWT Auth docs: [jwt-auth.readthedocs.io](https://jwt-auth.readthedocs.io/en/develop/)
- Vite docs: [vitejs.dev](https://vitejs.dev/)
