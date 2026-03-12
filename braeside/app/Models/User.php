<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'administrators';

    protected $fillable = [
        'firstname',
        'surname',
        'username',
        'password',
        'access_level',
        'email',
        'active',
        'client_id',
        'country_id',
        'province_id',
        'district_id',
        'region_id',
        'assembly_id',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'active' => 'boolean',
        ];
    }

    // ──────────────────────────────────────────────
    // Relationships
    // ──────────────────────────────────────────────

    public function assembly()
    {
        return $this->belongsTo(\App\Models\Assembly::class, 'assembly_id', 'assembly_id');
    }

    // ──────────────────────────────────────────────
    // Helpers
    // ──────────────────────────────────────────────

    public function isAdmin(): bool
    {
        return $this->access_level === 'Admin';
    }

    public function getFullNameAttribute(): string
    {
        return "{$this->firstname} {$this->surname}";
    }
}
