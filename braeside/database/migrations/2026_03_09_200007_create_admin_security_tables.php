<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // ADMIN & SECURITY: Audit, RBAC, record locking
        // --------------------------------------------------

        Schema::create('security_audit', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->timestamp('datetime')->useCurrent();
            $table->string('ip', 45)->nullable()->comment('IPv4 or IPv6');
            $table->string('user', 100)->nullable();
            $table->string('table', 100)->nullable();
            $table->string('action', 50)->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->index('datetime', 'idx_datetime');
            $table->index('user', 'idx_user');
            $table->index('action', 'idx_action');
            $table->index('table', 'idx_table');
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->bigIncrements('id');
            $table->unsignedInteger('user_id')->nullable();
            $table->string('user_name', 100)->nullable();
            $table->string('action', 50);
            $table->string('table_name', 100)->nullable();
            $table->unsignedInteger('record_id')->nullable();
            $table->json('old_values')->nullable();
            $table->json('new_values')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index('user_id', 'idx_user');
            $table->index('action', 'idx_action');
            $table->index('table_name', 'idx_table');
            $table->index(['table_name', 'record_id'], 'idx_record');
            $table->index('created_at', 'idx_created');
            $table->index('assembly_id', 'idx_assembly');
        });

        Schema::create('record_locking', function (Blueprint $table) {
            $table->increments('id');
            $table->string('table', 100);
            $table->timestamp('start_datetime')->nullable();
            $table->timestamp('confirm_datetime')->nullable();
            $table->text('keys')->nullable();
            $table->string('session_id', 128)->nullable();
            $table->string('user_id', 100)->nullable();
            $table->string('action', 50)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->index('table', 'idx_table_keys');
        });

        // RBAC tables
        Schema::create('zaoga_uggroups', function (Blueprint $table) {
            $table->increments('group_id');
            $table->string('label', 100)->unique();
        });

        Schema::create('zaoga_ugmembers', function (Blueprint $table) {
            $table->increments('id');
            $table->string('username', 100);
            $table->unsignedInteger('group_id');
            $table->foreign('group_id')->references('group_id')->on('zaoga_uggroups')->onDelete('cascade');
            $table->unique(['username', 'group_id'], 'uk_user_group');
        });

        Schema::create('zaoga_ugrights', function (Blueprint $table) {
            $table->increments('id');
            $table->string('table_name', 100);
            $table->unsignedInteger('group_id');
            $table->integer('access_mask')->comment('Bitmask: 1=List,2=Add,4=Edit,8=Delete,16=Export,32=Import,64=Print');
            $table->foreign('group_id')->references('group_id')->on('zaoga_uggroups')->onDelete('cascade');
            $table->unique(['table_name', 'group_id'], 'uk_table_group');
        });

        Schema::create('admin_rights', function (Blueprint $table) {
            $table->increments('id');
            $table->string('table_name', 100)->nullable();
            $table->string('access_level', 50)->nullable();
            $table->integer('access_mask')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('admin_members', function (Blueprint $table) {
            $table->increments('id');
            $table->string('username', 100)->nullable();
            $table->string('group_name', 100)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('admin_users', function (Blueprint $table) {
            $table->increments('id');
            $table->string('username', 100)->nullable();
            $table->string('access_level', 50)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // POPIA consent tracking
        Schema::create('consents', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('member_id');
            $table->enum('type', ['sms', 'email', 'data_processing', 'marketing']);
            $table->timestamp('given_at')->useCurrent();
            $table->string('given_via', 100)->nullable();
            $table->string('given_ip', 45)->nullable();
            $table->timestamp('revoked_at')->nullable();
            $table->string('revoked_via', 100)->nullable();
            $table->string('terms_version', 10)->default('1.0');
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('cascade');
            $table->unique(['member_id', 'type'], 'uk_consent');
            $table->index('type', 'idx_type');
            $table->index('revoked_at', 'idx_revoked');
        });

        // Soft delete scheduler
        Schema::create('deletion_schedules', function (Blueprint $table) {
            $table->increments('id');
            $table->string('table_name', 100);
            $table->unsignedInteger('record_id');
            $table->timestamp('scheduled_for');
            $table->timestamp('executed_at')->nullable();
            $table->unsignedInteger('created_by')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index('scheduled_for', 'idx_scheduled');
            $table->index(['table_name', 'record_id'], 'idx_table_record');
        });
    }

    public function down(): void
    {
        $tables = [
            'deletion_schedules', 'consents', 'admin_users', 'admin_members',
            'admin_rights', 'zaoga_ugrights', 'zaoga_ugmembers', 'zaoga_uggroups',
            'record_locking', 'audit_logs', 'security_audit',
        ];
        foreach ($tables as $t) {
            Schema::dropIfExists($t);
        }
    }
};
