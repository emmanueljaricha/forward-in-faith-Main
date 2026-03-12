<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SmsTemplateSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            [
                'name' => 'tithe_receipt',
                'message_type' => 'sms',
                'subject' => null,
                'content' => 'Dear {{name}}, your tithe of ZAR {{amount}} has been received. Receipt: {{receipt}}. God bless!',
                'max_length' => 160,
                'active' => true,
                'assembly_id' => null,
            ],
            [
                'name' => 'tithe_receipt',
                'message_type' => 'email',
                'subject' => 'Tithe Receipt — {{receipt}}',
                'content' => '<h2>Tithe Receipt</h2><p>Dear {{name}},</p><p>Thank you for your tithe of <strong>ZAR {{amount}}</strong> received on {{date}}.</p><p>Receipt Number: <strong>{{receipt}}</strong></p><p>May God bless you abundantly.</p><hr><p style="color:#888;font-size:12px;">Braeside Assembly — Forward in Faith</p>',
                'max_length' => 0,
                'active' => true,
                'assembly_id' => null,
            ],
            [
                'name' => 'welcome_sms',
                'message_type' => 'sms',
                'subject' => null,
                'content' => "Welcome to FIF {{assembly}}! We're blessed to have you, {{name}}. May God richly bless you.",
                'max_length' => 160,
                'active' => true,
                'assembly_id' => null,
            ],
            [
                'name' => 'pledge_confirm',
                'message_type' => 'sms',
                'subject' => null,
                'content' => 'Dear {{name}}, your pledge of ZAR {{amount}} towards {{purpose}} has been recorded. Due: {{due_date}}',
                'max_length' => 160,
                'active' => true,
                'assembly_id' => null,
            ],
            [
                'name' => 'announcement',
                'message_type' => 'sms',
                'subject' => null,
                'content' => '{{message}}',
                'max_length' => 480,
                'active' => true,
                'assembly_id' => null,
            ],
        ];

        foreach ($templates as $t) {
            DB::table('sms_templates')->insertOrIgnore(array_merge($t, [
                'created_at' => now(), 'updated_at' => now(),
            ]));
        }
    }
}
