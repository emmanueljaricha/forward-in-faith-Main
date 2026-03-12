<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class ReferenceDataSeeder extends Seeder
{
    public function run(): void
    {
        // Titles
        DB::table('tb_title')->insertOrIgnore(
            collect(['Mr', 'Mrs', 'Ms', 'Dr', 'Pastor', 'Elder', 'Deacon'])
                ->map(fn($t) => ['title_name' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );

        // Membership types
        DB::table('membership_type')->insertOrIgnore(
            collect(['Full Member', 'New Believer', 'Visitor'])
                ->map(fn($t) => ['member_status' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );

        // Access levels
        DB::table('access_level')->insertOrIgnore(
            collect(['Admin', 'User', 'Guest'])
                ->map(fn($t) => ['access_level' => $t, 'created_at' => now()])
                ->all()
        );

        // Payment modes
        DB::table('payment_mode')->insertOrIgnore(
            collect(['Cash', 'EFT', 'Card', 'Mobile Money'])
                ->map(fn($t) => ['payment_mode' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );

        // Pledge statuses
        DB::table('pledge_status')->insertOrIgnore(
            collect(['Open', 'Honoured', 'Overdue', 'Cancelled'])
                ->map(fn($t) => ['pledge_status' => $t, 'created_at' => now()])
                ->all()
        );

        // Church titles
        DB::table('church_title')->insertOrIgnore(
            collect(["Pastor", "Elder", "Deacon", "Usher", "Music Director", "Youth Leader", "Women's Leader", "Men's Leader"])
                ->map(fn($t) => ['church_title' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );

        // Message types
        DB::table('tb_messagetype')->insertOrIgnore(
            collect(['SMS', 'Email'])
                ->map(fn($t) => ['message_type' => $t, 'created_at' => now()])
                ->all()
        );

        // SMS service providers
        DB::table('tb_serviceprovider')->insertOrIgnore([
            ['service_provider' => 'Clickatell', 'connection_url' => 'https://api.clickatell.com/rest/message', 'created_at' => now()],
            ['service_provider' => 'BulkSMS', 'connection_url' => 'https://api.bulksms.com/v1/messages', 'created_at' => now()],
        ]);

        // Languages
        DB::table('language')->insertOrIgnore(
            collect(['English', 'Shona', 'Ndebele', 'Zulu', 'Xhosa', 'Afrikaans', 'Tswana', 'Sotho', 'French', 'Portuguese'])
                ->map(fn($t) => ['language' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );

        // Nationalities
        DB::table('nationality')->insertOrIgnore(
            collect(['South African', 'Zimbabwean', 'Mozambican', 'Zambian', 'Malawian', 'Congolese', 'Nigerian', 'Ghanaian', 'Kenyan'])
                ->map(fn($t) => ['nationality' => $t, 'created_at' => now(), 'updated_at' => now()])
                ->all()
        );
    }
}
