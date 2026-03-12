<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class MigrateLegacyData extends Command
{
    protected $signature = 'legacy:migrate
        {--dry-run : Count records without writing}
        {--only= : Comma-separated table list (members,tithes,pledges,administrators)}';
    protected $description = 'Migrate data from legacy database to new schema';

    public function handle(): int
    {
        $legacyDb = DB::connection('legacy');
        $only = $this->option('only') ? explode(',', $this->option('only')) : null;
        $isDryRun = $this->option('dry-run');
        $errors = [];

        $tables = [
            'members' => ['from' => 'people_info', 'pk' => 'member_id'],
            'tithes' => ['from' => 'tithing', 'pk' => 'tithe_id'],
            'pledges' => ['from' => 'pledges', 'pk' => 'pledge_id'],
            'administrators' => ['from' => 'administrators', 'pk' => 'id'],
        ];

        foreach ($tables as $name => $config) {
            if ($only && !in_array($name, $only)) continue;

            $this->info("Migrating {$name}...");
            $records = $legacyDb->table($config['from'])->get();
            $this->output->progressStart($records->count());

            $migrated = 0;
            foreach ($records as $record) {
                $data = (array)$record;

                // Normalize phone
                if (isset($data['cell']) && str_starts_with($data['cell'], '0')) {
                    $data['cell'] = '+27' . substr($data['cell'], 1);
                }
                // Normalize email
                if (isset($data['email'])) {
                    $data['email'] = strtolower(trim($data['email']));
                }

                // Idempotent check
                $exists = DB::table($config['from'])->where($config['pk'], $data[$config['pk']])->exists();
                if ($exists) {
                    $this->output->progressAdvance();
                    continue;
                }

                if (!$isDryRun) {
                    try {
                        DB::table($config['from'])->insert($data);
                        $migrated++;
                    } catch (\Exception $e) {
                        $errors[] = ['table' => $name, 'pk' => $data[$config['pk']], 'error' => $e->getMessage()];
                    }
                } else {
                    $migrated++;
                }
                $this->output->progressAdvance();
            }

            $this->output->progressFinish();
            $this->info("  → {$migrated}/{$records->count()} {$name} " . ($isDryRun ? '(dry run)' : 'migrated'));
        }

        if (!empty($errors)) {
            $this->warn(count($errors) . " errors logged to storage/logs/migration_errors.csv");
            $fp = fopen(storage_path('logs/migration_errors.csv'), 'w');
            fputcsv($fp, ['table', 'pk', 'error']);
            foreach ($errors as $e) fputcsv($fp, $e);
            fclose($fp);
        }

        return 0;
    }
}
