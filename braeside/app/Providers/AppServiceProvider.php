<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // ─── Authorization Gates ───
        Gate::define('manage-members', fn(User $u) => in_array($u->access_level, ['Admin', 'User']));
        Gate::define('manage-users', fn(User $u) => $u->access_level === 'Admin');
        Gate::define('view-audit', fn(User $u) => $u->access_level === 'Admin');
        Gate::define('send-sms', fn(User $u) => $u->active);
        Gate::define('manage-popia', fn(User $u) => $u->access_level === 'Admin');
        Gate::define('manage-finance', fn(User $u) => in_array($u->access_level, ['Admin', 'User']));
        Gate::define('manage-cell-groups', fn(User $u) => in_array($u->access_level, ['Admin', 'User']));
    }
}
