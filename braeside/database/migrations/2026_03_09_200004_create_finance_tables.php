<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // --------------------------------------------------
        // FINANCE TABLES
        // --------------------------------------------------

        Schema::create('tithing', function (Blueprint $table) {
            $table->increments('tithe_id');
            $table->unsignedInteger('member_id');
            $table->string('firstname', 100)->nullable()->comment('Denormalized');
            $table->string('surname', 100)->nullable()->comment('Denormalized');
            $table->date('date_paid');
            $table->decimal('amount', 10, 2);
            $table->string('receipt', 50)->nullable()->unique()->comment('RCPT-XXXX-YYYY-MM-NNNNN');
            $table->string('receipted_by', 200)->nullable();
            $table->string('payment_mode', 50)->nullable();
            $table->boolean('sms_sent')->default(false);
            $table->boolean('email_sent')->default(false);
            $table->string('receipt_pdf', 500)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->index('member_id', 'idx_member');
            $table->index('date_paid', 'idx_date');
            $table->index('assembly_id', 'idx_assembly');
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('restrict');
        });

        Schema::create('freewill_offering', function (Blueprint $table) {
            $table->increments('offering_id');
            $table->date('date');
            $table->decimal('amount_received', 10, 2);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->index('date', 'idx_date');
        });

        Schema::create('pledges', function (Blueprint $table) {
            $table->increments('pledge_id');
            $table->unsignedInteger('member_id');
            $table->string('firstname', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->date('date');
            $table->decimal('amount_pledged', 10, 2);
            $table->date('date_to_honour_pledge')->nullable();
            $table->string('pledge_status', 50)->default('Open');
            $table->string('pledge_towards', 100)->nullable();
            $table->decimal('balance_due', 10, 2);
            $table->decimal('payments_to_date', 10, 2)->default(0);
            $table->string('receipted_by', 200)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
            $table->index('member_id', 'idx_member');
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('restrict');
        });

        Schema::create('honour_pledge', function (Blueprint $table) {
            $table->increments('id');
            $table->unsignedInteger('pledge_id');
            $table->unsignedInteger('member_id');
            $table->string('firstname', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->date('date');
            $table->decimal('amount_paid', 10, 2);
            $table->string('receipt_no', 50)->nullable();
            $table->string('receipted_by', 200)->nullable();
            $table->string('title', 20)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('pledge_id')->references('pledge_id')->on('pledges')->onDelete('restrict');
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('restrict');
        });

        Schema::create('talents', function (Blueprint $table) {
            $table->increments('talents_id');
            $table->unsignedInteger('member_id');
            $table->string('firstname', 100)->nullable();
            $table->string('surname', 100)->nullable();
            $table->date('date_paid')->nullable();
            $table->string('receipted_by', 200)->nullable();
            $table->string('payment_mode', 50)->nullable();
            $table->decimal('amount', 10, 2)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('restrict');
        });

        Schema::create('tb_zvishandwa', function (Blueprint $table) {
            $table->increments('project_id');
            $table->string('project_name', 200);
            $table->text('description')->nullable();
            $table->date('date_launched')->nullable();
            $table->string('project_status', 50)->nullable();
            $table->date('closing_date')->nullable();
            $table->string('contribution_type', 50)->nullable();
            $table->decimal('total_cash_todate', 12, 2)->default(0);
            $table->boolean('pledges_accepted')->default(true);
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamps();
        });

        Schema::create('tb_contributions', function (Blueprint $table) {
            $table->increments('contribution_id');
            $table->unsignedInteger('member_id');
            $table->unsignedInteger('project_id')->nullable();
            $table->string('contribution_type', 50)->nullable();
            $table->decimal('cash_contribution', 10, 2)->default(0);
            $table->string('kind_contribution', 200)->nullable();
            $table->boolean('is_pledge')->default(false);
            $table->decimal('pledge_amount', 10, 2)->default(0);
            $table->date('date')->nullable();
            $table->date('date_to_honour_pledge')->nullable();
            $table->string('pledge_status', 50)->nullable();
            $table->decimal('pledge_paid_to_date', 10, 2)->default(0);
            $table->decimal('pledge_balance', 10, 2)->default(0);
            $table->string('project_name', 200)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->foreign('member_id')->references('member_id')->on('people_info')->onDelete('restrict');
        });

        Schema::create('tb_pledgecontributions', function (Blueprint $table) {
            $table->increments('pledge_contribution_id');
            $table->unsignedInteger('member_id');
            $table->unsignedInteger('project_id')->nullable();
            $table->string('project_name', 200)->nullable();
            $table->unsignedInteger('contribution_id')->nullable();
            $table->date('date_contribution_received')->nullable();
            $table->decimal('amount_received', 10, 2)->nullable();
            $table->unsignedInteger('country_id')->nullable();
            $table->unsignedInteger('province_id')->nullable();
            $table->unsignedInteger('district_id')->nullable();
            $table->unsignedInteger('region_id')->nullable();
            $table->unsignedInteger('assembly_id')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        $tables = [
            'tb_pledgecontributions', 'tb_contributions', 'tb_zvishandwa',
            'talents', 'honour_pledge', 'pledges', 'freewill_offering', 'tithing',
        ];
        foreach ($tables as $t) {
            Schema::dropIfExists($t);
        }
    }
};
