<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // SERVICE TABLES & LEGACY
        // --------------------------------------------------

        Schema::create('sunday_services', function (Blueprint $table) {
            $table->increments('service_id');
            $table->date('date');
            $table->string('speaker', 200)->nullable();
            $table->string('topic', 300)->nullable();
            $table->text('summary_of_topic')->nullable();
            $table->string('assembly', 200)->nullable();
            $table->integer('new_believers')->default(0);
            $table->integer('visitors')->default(0);
            $table->integer('attendance')->default(0);
            $table->decimal('tithes', 10, 2)->default(0);
            $table->decimal('freewill_offering', 10, 2)->default(0);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index('date', 'idx_date');
        });

        Schema::create('register', function (Blueprint $table) {
            $table->increments('id');
            $table->string('member', 200)->nullable();
            $table->string('cell_group', 200)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('assembly', function (Blueprint $table) {
            $table->increments('id');
            $table->string('assembly', 200);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('conf_delegates', function (Blueprint $table) {
            $table->increments('member_id');
            $table->string('name', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->string('email', 254)->nullable();
            $table->string('cell', 20)->nullable();
            $table->string('telephone', 20)->nullable();
            $table->text('address')->nullable();
            $table->date('join_date')->nullable();
            $table->string('marital', 50)->nullable();
            $table->string('gender', 10)->nullable();
            $table->date('dob')->nullable();
            $table->string('church_title', 100)->nullable();
            $table->string('status', 50)->nullable();
            $table->string('Nationality', 100)->nullable();
            $table->string('native_language', 100)->nullable();
            $table->string('department', 100)->nullable();
            $table->string('assembly', 200)->nullable();
            $table->string('cell_group', 100)->nullable();
            $table->string('status_level', 50)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->string('title', 20)->nullable();
            $table->unsignedInteger('member_ref')->nullable()->comment('FK to people_info');
            $table->string('deeper_life_attendance_status', 50)->nullable();
            $table->string('deeper_life_vip_status', 50)->nullable();
            $table->string('deeper_life_tag_status', 50)->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_newbelivers', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->string('cell', 20)->nullable();
            $table->date('date')->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_visitors', function (Blueprint $table) {
            $table->increments('id');
            $table->string('name', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->string('cell', 20)->nullable();
            $table->date('date')->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });

        // --------------------------------------------------
        // VIEW: vw_select_leader
        // --------------------------------------------------
        DB::statement("
            CREATE OR REPLACE VIEW vw_select_leader AS
            SELECT t.title_name, p.name, p.surname, p.cell, p.member_id,
                   p.country_id, p.district_id, p.region_id, p.province_id, p.assembly_id
            FROM people_info p
            LEFT JOIN tb_title t ON p.title_id = t.id
            WHERE p.deleted_at IS NULL AND p.status_level = 'Active'
        ");
    }

    public function down(): void
    {
        DB::statement('DROP VIEW IF EXISTS vw_select_leader');
        $tables = [
            'tb_visitors', 'tb_newbelivers', 'conf_delegates', 'assembly',
            'register', 'sunday_services',
        ];
        foreach ($tables as $t) {
            Schema::dropIfExists($t);
        }
    }
};
