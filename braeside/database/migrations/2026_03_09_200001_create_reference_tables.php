<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // REFERENCE TABLES (no FK dependencies)
        // --------------------------------------------------

        Schema::create('tb_title', function (Blueprint $table) {
            $table->increments('id');
            $table->string('title_name', 20)->unique()->comment('Mr, Mrs, Dr, Pastor, Elder, etc.');
            $table->timestamps();
            $table->engine = 'InnoDB';
            $table->charset = 'utf8mb4';
        });

        Schema::create('nationality', function (Blueprint $table) {
            $table->increments('id');
            $table->string('nationality', 100)->unique();
            $table->unsignedInteger('country_id')->nullable()->comment('FK to tb_country');
            $table->timestamps();
        });

        Schema::create('language', function (Blueprint $table) {
            $table->increments('id');
            $table->string('language', 100)->unique();
            $table->timestamps();
        });

        Schema::create('church_title', function (Blueprint $table) {
            $table->increments('id');
            $table->string('church_title', 100)->unique()->comment('Pastor, Elder, Deacon, Usher, etc.');
            $table->timestamps();
        });

        Schema::create('department', function (Blueprint $table) {
            $table->increments('id');
            $table->string('department', 100);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('membership_type', function (Blueprint $table) {
            $table->increments('id');
            $table->string('member_status', 50)->unique()->comment('Full Member, New Believer, Visitor');
            $table->unsignedInteger('country_id')->nullable();
            $table->timestamps();
        });

        Schema::create('payment_mode', function (Blueprint $table) {
            $table->increments('id');
            $table->string('payment_mode', 50)->unique()->comment('Cash, EFT, Card, Mobile Money');
            $table->timestamps();
        });

        Schema::create('speakers', function (Blueprint $table) {
            $table->increments('speaker_id');
            $table->string('speaker', 200);
            $table->timestamps();
        });

        Schema::create('access_level', function (Blueprint $table) {
            $table->increments('id');
            $table->string('access_level', 50)->unique()->comment('Admin, User, Guest');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('pledge_status', function (Blueprint $table) {
            $table->increments('id');
            $table->string('pledge_status', 50)->unique()->comment('Open, Honoured, Overdue, Cancelled');
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('pledge_towards', function (Blueprint $table) {
            $table->increments('id');
            $table->string('pledge_towards', 100);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('offering_type', function (Blueprint $table) {
            $table->increments('type_id');
            $table->string('type', 100);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('offering_towards', function (Blueprint $table) {
            $table->increments('torwards');
            $table->string('offering_towards', 100);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('announcement_to', function (Blueprint $table) {
            $table->increments('id');
            $table->string('announcement_to', 100);
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('announcement_from', function (Blueprint $table) {
            $table->increments('id');
            $table->string('announcement_from', 100);
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('announcement_type', function (Blueprint $table) {
            $table->increments('id');
            $table->string('announcement_type', 100);
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_messagetype', function (Blueprint $table) {
            $table->increments('messagetype_id');
            $table->string('message_type', 100);
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_messagenames', function (Blueprint $table) {
            $table->increments('message_name_id');
            $table->string('message_name', 100);
            $table->timestamp('created_at')->useCurrent();
        });

        Schema::create('tb_clienttype', function (Blueprint $table) {
            $table->increments('client_type_id');
            $table->string('client_type', 100);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        $tables = [
            'tb_clienttype', 'tb_messagenames', 'tb_messagetype',
            'announcement_type', 'announcement_from', 'announcement_to',
            'offering_towards', 'offering_type', 'pledge_towards',
            'pledge_status', 'access_level', 'speakers', 'payment_mode',
            'membership_type', 'department', 'church_title', 'language',
            'nationality', 'tb_title',
        ];
        foreach ($tables as $t) {
            Schema::dropIfExists($t);
        }
    }
};
