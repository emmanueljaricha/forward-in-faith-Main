<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class PurgeDeletedMembers extends Command
{
    protected $signature = 'members:purge {--dry-run : Show what would be deleted without actually deleting}';
    protected $description = 'Hard delete members whose soft-delete retention period (90 days) has expired';

    public function handle(): int
    {
        $retentionDays = env('SOFT_DELETE_RETENTION_DAYS', 90);
        $cutoff = now()->subDays($retentionDays);

        $scheduled = DB::table('deletion_schedules')
            ->where('table_name', 'people_info')
            ->where('scheduled_for', '<=', now())
            ->whereNull('executed_at')
            ->get();

        if ($scheduled->isEmpty()) {
            $this->info('No members to purge.');
            return 0;
        }

        $this->info("Found {$scheduled->count()} member(s) eligible for hard deletion.");

        if ($this->option('dry-run')) {
            foreach ($scheduled as $s) {
                $this->line("  Would delete member #{$s->record_id}");
            }
            return 0;
        }

        $purged = 0;
        foreach ($scheduled as $s) {
            // Remove member record (financial records preserved)
            DB::table('tb_cellgroupmembers')->where('member_id', $s->record_id)->delete();
            DB::table('people_info')->where('member_id', $s->record_id)->delete();
            DB::table('deletion_schedules')->where('id', $s->id)->update(['executed_at' => now()]);
            $purged++;
        }

        $this->info("Purged {$purged} member(s). Financial records preserved.");
        return 0;
    }
}
