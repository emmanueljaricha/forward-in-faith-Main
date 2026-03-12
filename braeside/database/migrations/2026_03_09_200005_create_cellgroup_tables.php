<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // CELL GROUP TABLES
        // --------------------------------------------------

        Schema::create('cell_group_area', function (Blueprint $table) {
            $table->increments('area_id');
            $table->string('cell_group_area', 200);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('cell_groups', function (Blueprint $table) {
            $table->increments('group_id');
            $table->string('group_name', 200);
            $table->string('leader_name', 100)->nullable();
            $table->string('leader_surname', 100)->nullable();
            $table->string('cell_group_area', 200)->nullable();
            $table->unsignedInteger('member_id')->nullable()->comment('Leader member_id');
            $table->unsignedInteger('area_id')->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->foreign('area_id')->references('area_id')->on('cell_group_area')->onDelete('set null');
        });

        Schema::create('cell_group_activities', function (Blueprint $table) {
            $table->increments('activities_id');
            $table->unsignedInteger('group_id');
            $table->date('date');
            $table->string('theme', 200)->nullable();
            $table->text('summary')->nullable();
            $table->integer('attendance_register')->default(0)->comment('Attendance count');
            $table->string('cell_group_name', 200)->nullable();
            $table->integer('new_believers')->default(0);
            $table->integer('visitors')->default(0);
            $table->decimal('freewill_offering', 10, 2)->default(0);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('group_id')->references('group_id')->on('cell_groups')->onDelete('cascade');
        });

        Schema::create('tb_cellgroupmembers', function (Blueprint $table) {
            $table->increments('cellgm_id');
            $table->unsignedInteger('member_id');
            $table->unsignedInteger('group_id');
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('cascade');
            $table->foreign('group_id')->references('group_id')->on('cell_groups')->onDelete('cascade');
            $table->unique(['member_id', 'group_id'], 'uk_member_group');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tb_cellgroupmembers');
        Schema::dropIfExists('cell_group_activities');
        Schema::dropIfExists('cell_groups');
        Schema::dropIfExists('cell_group_area');
    }
};
