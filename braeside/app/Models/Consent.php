<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Consent extends Model
{
    public $timestamps = false;

    protected $table = 'consents';

    protected $fillable = [
        'member_id', 'type', 'given_at', 'given_via', 'given_ip',
        'revoked_at', 'revoked_via', 'terms_version', 'created_at',
    ];

    protected $casts = [
        'given_at' => 'datetime',
        'revoked_at' => 'datetime',
        'created_at' => 'datetime',
    ];

    public function member()
    {
        return $this->belongsTo(Member::class, 'member_id', 'member_id');
    }

    public function scopeActive($query)
    {
        return $query->whereNull('revoked_at');
    }
}
