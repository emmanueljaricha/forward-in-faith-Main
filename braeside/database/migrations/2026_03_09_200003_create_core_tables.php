<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // CORE TABLES: people_info + administrators
        // --------------------------------------------------

        Schema::create('people_info', function (Blueprint $table) {
            $table->increments('member_id');
            // Personal
            $table->unsignedInteger('title_id')->nullable()->comment('FK to tb_title');
            $table->string('name', 100)->comment('First name');
            $table->string('surname', 100)->comment('Last name');
            $table->enum('gender', ['M', 'F', 'Other'])->nullable();
            $table->date('dob')->nullable()->comment('Date of birth');
            $table->enum('marital', ['Single', 'Married', 'Divorced', 'Widowed'])->nullable();
            // Contact
            $table->string('email', 254)->nullable()->comment('Email address');
            $table->string('cell', 20)->nullable()->comment('Mobile phone, E.164');
            $table->string('telephone', 20)->nullable();
            $table->text('address')->nullable();
            // Church
            $table->date('join_date')->nullable();
            $table->string('membership_type', 50)->default('Full Member');
            $table->enum('status_level', ['Active', 'Inactive', 'Suspended'])->default('Active');
            $table->string('church_title', 100)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('assembly', 200)->nullable()->comment('Denormalized');
            $table->string('cell_group', 100)->nullable()->comment('Denormalized');
            // Demographics
            $table->string('Nationality', 100)->nullable();
            $table->string('native_language', 100)->nullable();
            // Geographic FKs
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            // Metadata
            $table->integer('order')->default(0)->comment('Display sort order');
            $table->timestamps();
            $table->softDeletes();
            $table->unsignedInteger('created_by')->nullable();
            $table->unsignedInteger('updated_by')->nullable();
            // Indexes
            $table->index('email', 'idx_email');
            $table->index('cell', 'idx_cell');
            $table->index('assembly_id', 'idx_assembly_id');
            $table->index('membership_type', 'idx_membership_type');
            $table->index('status_level', 'idx_status');
            $table->index('deleted_at', 'idx_deleted');
            $table->index(['name', 'surname'], 'idx_name_surname');
            // FKs
            $table->foreign('assembly_id')->references('assembly_id')->on('tb_assembly')->onDelete('restrict');
            $table->foreign('title_id')->references('id')->on('tb_title')->onDelete('set null');
        });

        Schema::create('administrators', function (Blueprint $table) {
            $table->increments('id');
            $table->string('firstname', 100);
            $table->string('surname', 100);
            $table->string('username', 100)->unique();
            $table->string('password', 255)->comment('bcrypt hash, cost=12');
            $table->string('access_level', 50)->default('User');
            $table->string('email', 254)->nullable();
            $table->boolean('active')->default(true);
            $table->unsignedInteger('client_id')->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->rememberToken();
            $table->timestamp('email_verified_at')->nullable();
            $table->timestamps();
            $table->index('username', 'idx_username');
            $table->index('active', 'idx_active');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('administrators');
        Schema::dropIfExists('people_info');
    }
};
