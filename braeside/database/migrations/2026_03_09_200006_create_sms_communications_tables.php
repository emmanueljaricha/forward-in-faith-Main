<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // SMS & COMMUNICATIONS TABLES
        // --------------------------------------------------

        Schema::create('announcements', function (Blueprint $table) {
            $table->increments('announcement_id');
            $table->date('date');
            $table->text('announcement')->comment('Message body');
            $table->string('announcement_to', 500)->nullable();
            $table->string('posted_by', 200)->nullable();
            $table->string('assembly', 200)->nullable();
            $table->integer('total_recipients')->default(0);
            $table->integer('total_sent')->default(0);
            $table->integer('total_failed')->default(0);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index('date', 'idx_date');
        });

        Schema::create('tb_messages', function (Blueprint $table) {
            $table->increments('message_id');
            $table->unsignedInteger('message_type_id');
            $table->unsignedInteger('message_name_id');
            $table->text('message')->comment('Template with placeholders');
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->foreign('message_type_id')->references('messagetype_id')->on('tb_messagetype')->onDelete('restrict');
            $table->foreign('message_name_id')->references('message_name_id')->on('tb_messagenames')->onDelete('restrict');
        });

        Schema::create('tb_serviceprovider', function (Blueprint $table) {
            $table->increments('service_provider_id');
            $table->string('service_provider', 100)->comment('Clickatell, BulkSMS, Twilio');
            $table->string('login_name', 200)->nullable();
            $table->text('other_parameters')->nullable()->comment('JSON: API keys');
            $table->string('connection_url', 500)->nullable();
            $table->string('login_password', 200)->nullable()->comment('Encrypted');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_subscriptions', function (Blueprint $table) {
            $table->increments('subscription_type_id');
            $table->integer('sms_qty');
            $table->decimal('subscription_fee', 10, 2)->nullable();
            $table->string('subscription_name', 100)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_clients', function (Blueprint $table) {
            $table->increments('client_id');
            $table->string('client_name', 200);
            $table->unsignedInteger('subscription_type_id')->nullable();
            $table->unsignedInteger('client_type_id')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('subscription_type_id')->references('subscription_type_id')->on('tb_subscriptions')->onDelete('set null');
            $table->foreign('client_type_id')->references('client_type_id')->on('tb_clienttype')->onDelete('set null');
        });

        Schema::create('tb_smsconnectionmap', function (Blueprint $table) {
            $table->increments('connection_id');
            $table->unsignedInteger('client_id')->nullable();
            $table->string('username', 200)->nullable();
            $table->string('password', 200)->nullable()->comment('Encrypted');
            $table->boolean('is_active')->default(true);
            $table->string('url', 500)->nullable();
            $table->unsignedInteger('service_provider_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('service_provider_id')->references('service_provider_id')->on('tb_serviceprovider')->onDelete('set null');
        });

        Schema::create('tb_contactdetails', function (Blueprint $table) {
            $table->increments('contact_id');
            $table->string('address1', 200)->nullable();
            $table->string('address2', 200)->nullable();
            $table->string('surbub', 100)->nullable()->comment('Suburb');
            $table->string('city', 100)->nullable();
            $table->string('telephone1', 20)->nullable();
            $table->string('telephone2', 20)->nullable();
            $table->string('email_address', 254)->nullable();
            $table->string('website', 300)->nullable();
            $table->string('facebooklink', 300)->nullable();
            $table->string('twitter', 300)->nullable();
            $table->string('youtube', 300)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // SMS delivery log for announcements
        Schema::create('announcement_sms_log', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('announcement_id');
            $table->unsignedInteger('member_id');
            $table->string('phone', 20)->comment('E.164');
            $table->enum('status', ['queued', 'sent', 'delivered', 'failed'])->default('queued');
            $table->unsignedInteger('provider_id')->nullable();
            $table->string('provider_msg_id', 100)->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->text('failed_reason')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('announcement_id')->references('announcement_id')->on('announcements')->onDelete('cascade');
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('cascade');
            $table->index('status', 'idx_status');
            $table->index('announcement_id', 'idx_announcement');
            $table->index('sent_at', 'idx_sent_at');
        });

        // SMS templates
        Schema::create('sms_templates', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100)->comment('tithe_receipt, welcome_sms');
            $table->enum('message_type', ['sms', 'email'])->default('sms');
            $table->string('subject', 200)->nullable();
            $table->text('content');
            $table->integer('max_length')->default(160);
            $table->boolean('active')->default(true);
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->index('name', 'idx_name');
            $table->index('message_type', 'idx_type');
            $table->index('assembly_id', 'idx_assembly');
        });
    }

    public function down(): void
    {
        $tables = [
            'sms_templates', 'announcement_sms_log', 'tb_contactdetails',
            'tb_smsconnectionmap', 'tb_clients', 'tb_subscriptions',
            'tb_serviceprovider', 'tb_messages', 'announcements',
        ];
        foreach ($tables as $t) {
            Schema::dropIfExists($t);
        }
    }
};
