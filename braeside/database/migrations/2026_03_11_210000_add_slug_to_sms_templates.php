<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sms_templates', function (Blueprint $table) {
            $table->string('slug', 100)->nullable()->unique()->after('name');
            $table->string('type', 20)->nullable()->after('slug')
                ->comment('sms, email, or sms+email');
        });
    }

    public function down(): void
    {
        Schema::table('sms_templates', function (Blueprint $table) {
            $table->dropColumn(['slug', 'type']);
        });
    }
};
