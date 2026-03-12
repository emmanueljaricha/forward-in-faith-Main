<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // GEOGRAPHIC HIERARCHY: Country → Province → District → Region → Assembly
        // --------------------------------------------------

        Schema::create('tb_country', function (Blueprint $table) {
            $table->increments('country_id');
            $table->string('country_name', 100)->unique();
            $table->string('country_leader', 200)->nullable();
            $table->timestamps();
        });

        Schema::create('tb_province', function (Blueprint $table) {
            $table->increments('province_id');
            $table->unsignedInteger('country_id');
            $table->string('province_name', 100);
            $table->string('province_leader', 200)->nullable();
            $table->timestamps();
            $table->foreign('country_id')->references('country_id')->on('tb_country')->onDelete('restrict');
            $table->unique(['country_id', 'province_name'], 'uk_province');
        });

        Schema::create('tb_district', function (Blueprint $table) {
            $table->increments('district_id');
            $table->unsignedInteger('country_id');
            $table->unsignedInteger('province_id');
            $table->string('district_name', 100);
            $table->string('district_leader', 200)->nullable();
            $table->timestamps();
            $table->foreign('province_id')->references('province_id')->on('tb_province')->onDelete('restrict');
            $table->unique(['province_id', 'district_name'], 'uk_district');
        });

        Schema::create('tb_region', function (Blueprint $table) {
            $table->increments('region_id');
            $table->unsignedInteger('country_id');
            $table->unsignedInteger('province_id');
            $table->unsignedInteger('district_id');
            $table->string('region_name', 100);
            $table->string('region_leader', 200)->nullable();
            $table->timestamps();
            $table->foreign('district_id')->references('district_id')->on('tb_district')->onDelete('restrict');
            $table->unique(['district_id', 'region_name'], 'uk_region');
        });

        Schema::create('tb_assembly', function (Blueprint $table) {
            $table->increments('assembly_id');
            $table->unsignedInteger('country_id');
            $table->unsignedInteger('province_id');
            $table->unsignedInteger('district_id');
            $table->unsignedInteger('region_id');
            $table->string('assembly_name', 200);
            $table->string('assembly_leader', 200)->nullable();
            $table->timestamps();
            $table->foreign('region_id')->references('region_id')->on('tb_region')->onDelete('restrict');
            $table->unique(['region_id', 'assembly_name'], 'uk_assembly');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tb_assembly');
        Schema::dropIfExists('tb_region');
        Schema::dropIfExists('tb_district');
        Schema::dropIfExists('tb_province');
        Schema::dropIfExists('tb_country');
    }
};
