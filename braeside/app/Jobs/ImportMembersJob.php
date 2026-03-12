<?php

namespace App\Jobs;

use App\Models\Member;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * F1.6 AC-5 — Background import job with progress tracking
 */
class ImportMembersJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public $timeout = 600;

    public function __construct(
        public string $filePath,
        public array $columnMapping,
        public int $userId,
        public int $assemblyId,
        public string $progressKey // cache key for progress tracking
    ) {}

    public function handle(): void
    {
        $rows = $this->parseCsv($this->filePath);
        $total = count($rows);
        $imported = 0;
        $errors = [];

        foreach ($rows as $index => $row) {
            try {
                $data = [];
                foreach ($this->columnMapping as $csvCol => $dbCol) {
                    if ($dbCol && isset($row[$csvCol])) {
                        $data[$dbCol] = $row[$csvCol];
                    }
                }

                if (empty($data['name']) || empty($data['surname'])) {
                    $errors[] = ['row' => $index + 2, 'errors' => ['Name and surname are required']];
                    continue;
                }

                // Duplicate check
                if (!empty($data['email'])) {
                    $exists = Member::where('email', $data['email'])->whereNull('deleted_at')->exists();
                    if ($exists) {
                        $errors[] = ['row' => $index + 2, 'errors' => ["Email {$data['email']} already exists"]];
                        continue;
                    }
                }

                $data['membership_type'] = $data['membership_type'] ?? 'Full Member';
                $data['assembly_id'] = $this->assemblyId;
                $data['status_level'] = 'Active';
                $data['created_at'] = now();
                $data['updated_at'] = now();

                DB::table('people_info')->insert($data);
                $imported++;
            } catch (\Throwable $e) {
                $errors[] = ['row' => $index + 2, 'errors' => [$e->getMessage()]];
            }

            // Update progress every 20 rows
            if (($index + 1) % 20 === 0 || ($index + 1) === $total) {
                cache()->put($this->progressKey, [
                    'total' => $total,
                    'processed' => $index + 1,
                    'imported' => $imported,
                    'errors' => count($errors),
                    'status' => ($index + 1) === $total ? 'complete' : 'processing',
                    'error_details' => $errors,
                ], 3600);
            }
        }

        // Final update
        cache()->put($this->progressKey, [
            'total' => $total,
            'processed' => $total,
            'imported' => $imported,
            'errors' => count($errors),
            'status' => 'complete',
            'error_details' => $errors,
        ], 3600);

        // Clean up temp file
        if (file_exists($this->filePath)) {
            unlink($this->filePath);
        }

        Log::info("ImportMembersJob complete: imported={$imported}, errors=" . count($errors));
    }

    private function parseCsv(string $path): array
    {
        $rows = [];
        if (($handle = fopen($path, 'r')) !== false) {
            $header = fgetcsv($handle); // skip header
            while (($row = fgetcsv($handle)) !== false) {
                $rows[] = $row;
            }
            fclose($handle);
        }
        return $rows;
    }

    public function failed(\Throwable $exception): void
    {
        cache()->put($this->progressKey, [
            'status' => 'failed',
            'error' => $exception->getMessage(),
        ], 3600);
        Log::error("ImportMembersJob failed: {$exception->getMessage()}");
    }
}
