<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Assembly extends Model
{
    protected $table = 'tb_assembly';
    protected $primaryKey = 'assembly_id';

    protected $fillable = [
        'country_id',
        'province_id',
        'district_id',
        'region_id',
        'assembly_name',
        'assembly_leader',
    ];
}
