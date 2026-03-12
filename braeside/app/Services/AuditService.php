<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Request;

class AuditService
{
    public function log(
        string $action,
        string $table,
        ?int $recordId,
        ?User $user = null,
        ?array $oldValues = null,
        ?array $newValues = null
    ): void {
        $authUser = $user ?? auth('api')->user();

        DB::table('audit_logs')->insert([
            'user_id' => $authUser?->id,
            'user_name' => $authUser?->username,
            'action' => $action,
            'table_name' => $table,
            'record_id' => $recordId,
            'old_values' => $oldValues ? json_encode($oldValues) : null,
            'new_values' => $newValues ? json_encode($newValues) : null,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent(),
            'assembly_id' => $authUser?->assembly_id,
            'created_at' => now(),
        ]);
    }
}
