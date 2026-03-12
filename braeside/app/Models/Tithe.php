<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tithe extends Model
{
    protected $table = 'tithing';
    protected $primaryKey = 'tithe_id';

    protected $fillable = [
        'member_id', 'firstname', 'surname', 'date_paid', 'amount', 'receipt',
        'receipted_by', 'payment_mode', 'sms_sent', 'email_sent', 'receipt_pdf',
        'country_id', 'province_id', 'district_id', 'region_id', 'assembly_id',
    ];

    protected function casts(): array
    {
        return [
            'date_paid' => 'date',
            'amount' => 'decimal:2',
            'sms_sent' => 'boolean',
            'email_sent' => 'boolean',
        ];
    }

    public function member()
    {
        return $this->belongsTo(\App\Models\Member::class, 'member_id', 'member_id');
    }
}
