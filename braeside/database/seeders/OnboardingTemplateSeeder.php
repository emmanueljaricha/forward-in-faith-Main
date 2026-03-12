<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OnboardingTemplateSeeder extends Seeder
{
    public function run(): void
    {
        $templates = [
            [
                'name'         => 'onboarding_welcome',
                'slug'         => 'onboarding_welcome',
                'type'         => 'sms+email',
                'message_type' => 'sms',
                'subject'      => 'Welcome to Forward in Faith!',
                'content'      => 'Welcome {{name}} {{surname}}! We are so excited to have you join our church family. May God bless you richly on this new journey of faith. We look forward to growing together with you!',
                'max_length'   => 320,
                'active'       => true,
                'created_at'   => now(),
                'updated_at'   => now(),
            ],
            [
                'name'         => 'onboarding_getting_started',
                'slug'         => 'onboarding_getting_started',
                'type'         => 'email',
                'message_type' => 'email',
                'subject'      => 'Your Getting Started Guide',
                'content'      => "Dear {{name}},\n\nThank you for joining Forward in Faith! Here are a few things to help you get started:\n\n1. Join us every Sunday for worship services\n2. Connect with a Cell Group near you for fellowship\n3. Speak to a pastor about water baptism\n4. Download our church app to stay connected\n\nWe are here to support you every step of the way.\n\nGod bless you,\nForward in Faith Church",
                'max_length'   => 1000,
                'active'       => true,
                'created_at'   => now(),
                'updated_at'   => now(),
            ],
            [
                'name'         => 'onboarding_cell_group',
                'slug'         => 'onboarding_cell_group',
                'type'         => 'sms+email',
                'message_type' => 'sms',
                'subject'      => 'Join a Cell Group Near You',
                'content'      => "Hi {{name}}, we'd love for you to join a Cell Group near you! Cell Groups meet weekly for Bible study, prayer, and fellowship. It's a wonderful way to build meaningful friendships and grow in your faith. Ask your pastor or the church office to connect you with a group today.",
                'max_length'   => 320,
                'active'       => true,
                'created_at'   => now(),
                'updated_at'   => now(),
            ],
            [
                'name'         => 'onboarding_checkin',
                'slug'         => 'onboarding_checkin',
                'type'         => 'sms',
                'message_type' => 'sms',
                'subject'      => 'How are you doing?',
                'content'      => "Hi {{name}}, it's been 2 weeks since you joined Forward in Faith. We'd love to hear how you're doing! Feel free to reach out to us anytime. God bless you!",
                'max_length'   => 160,
                'active'       => true,
                'created_at'   => now(),
                'updated_at'   => now(),
            ],
            [
                'name'         => 'onboarding_followup',
                'slug'         => 'onboarding_followup',
                'type'         => 'email',
                'message_type' => 'email',
                'subject'      => 'One Month Together — We Value Your Feedback',
                'content'      => "Dear {{name}},\n\nIt's been one month since you joined Forward in Faith, and we are grateful to have you as part of our family!\n\nWe would love to hear about your experience so far. Your feedback helps us serve you better.\n\nPlease don't hesitate to reach out to a pastor or the church office if you need anything at all.\n\nWith love and prayers,\nForward in Faith Church",
                'max_length'   => 1000,
                'active'       => true,
                'created_at'   => now(),
                'updated_at'   => now(),
            ],
        ];

        foreach ($templates as $t) {
            $existing = DB::table('sms_templates')->where('slug', $t['slug'])->first();
            if (!$existing) {
                DB::table('sms_templates')->insert($t);
            }
        }
    }
}
