<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class GeographySeeder extends Seeder
{
    public function run(): void
    {
        // Country
        $countryId = DB::table('tb_country')->insertGetId([
            'country_name' => 'South Africa',
            'country_leader' => null,
            'created_at' => now(), 'updated_at' => now(),
        ]);

        // Provinces
        $gauteng = DB::table('tb_province')->insertGetId([
            'country_id' => $countryId,
            'province_name' => 'Gauteng',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $westernCape = DB::table('tb_province')->insertGetId([
            'country_id' => $countryId,
            'province_name' => 'Western Cape',
            'created_at' => now(), 'updated_at' => now(),
        ]);

        // Districts
        $jhb = DB::table('tb_district')->insertGetId([
            'country_id' => $countryId, 'province_id' => $gauteng,
            'district_name' => 'Johannesburg',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $pta = DB::table('tb_district')->insertGetId([
            'country_id' => $countryId, 'province_id' => $gauteng,
            'district_name' => 'Pretoria',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $cpt = DB::table('tb_district')->insertGetId([
            'country_id' => $countryId, 'province_id' => $westernCape,
            'district_name' => 'Cape Town',
            'created_at' => now(), 'updated_at' => now(),
        ]);

        // Regions
        $jhbCentral = DB::table('tb_region')->insertGetId([
            'country_id' => $countryId, 'province_id' => $gauteng, 'district_id' => $jhb,
            'region_name' => 'Johannesburg Central',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $jhbSouth = DB::table('tb_region')->insertGetId([
            'country_id' => $countryId, 'province_id' => $gauteng, 'district_id' => $jhb,
            'region_name' => 'Johannesburg South',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $ptaEast = DB::table('tb_region')->insertGetId([
            'country_id' => $countryId, 'province_id' => $gauteng, 'district_id' => $pta,
            'region_name' => 'Pretoria East',
            'created_at' => now(), 'updated_at' => now(),
        ]);
        $cptCentral = DB::table('tb_region')->insertGetId([
            'country_id' => $countryId, 'province_id' => $westernCape, 'district_id' => $cpt,
            'region_name' => 'Cape Town Central',
            'created_at' => now(), 'updated_at' => now(),
        ]);

        // Assemblies
        $assemblies = [
            ['region_id' => $jhbCentral, 'name' => 'Ultra City'],
            ['region_id' => $jhbCentral, 'name' => 'Midrand'],
            ['region_id' => $jhbSouth, 'name' => 'Sandton'],
            ['region_id' => $ptaEast, 'name' => 'Pretoria Assembly'],
            ['region_id' => $cptCentral, 'name' => 'Cape Town Assembly'],
        ];

        foreach ($assemblies as $a) {
            $regionRow = DB::table('tb_region')->where('region_id', $a['region_id'])->first();
            DB::table('tb_assembly')->insert([
                'country_id' => $countryId,
                'province_id' => $regionRow->province_id,
                'district_id' => $regionRow->district_id,
                'region_id' => $a['region_id'],
                'assembly_name' => $a['name'],
                'created_at' => now(), 'updated_at' => now(),
            ]);
        }
    }
}
