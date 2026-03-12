<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Member extends Model
{
    use SoftDeletes;

    protected $table = 'people_info';
    protected $primaryKey = 'member_id';

    protected $fillable = [
        'name', 'surname', 'email', 'cell', 'telephone', 'address',
        'dob', 'join_date', 'gender', 'marital', 'title_id',
        'church_title', 'status', 'status_level', 'membership_type',
        'nationality', 'native_language', 'department', 'assembly',
        'cell_group', 'photo_url',
        'country_id', 'province_id', 'district_id', 'region_id', 'assembly_id',
    ];

    protected function casts(): array
    {
        return [
            'dob' => 'date',
            'join_date' => 'date',
        ];
    }

    // ─── Scopes ───

    public function scopeForUser($query, $user)
    {
        if ($user && $user->access_level !== 'Admin' && $user->assembly_id) {
            $query->where('assembly_id', $user->assembly_id);
        }
    }

    public function scopeActive($query)
    {
        $query->where('status_level', 'Active');
    }

    // ─── Relationships ───

    public function title()
    {
        return $this->belongsTo(\App\Models\Title::class, 'title_id', 'id');
    }

    public function assemblyRelation()
    {
        return $this->belongsTo(\App\Models\Assembly::class, 'assembly_id', 'assembly_id');
    }

    // ─── Computed ───

    public function getFullNameAttribute(): string
    {
        return "{$this->name} {$this->surname}";
    }

    public function getAgeAttribute(): ?int
    {
        return $this->dob ? $this->dob->age : null;
    }
}
