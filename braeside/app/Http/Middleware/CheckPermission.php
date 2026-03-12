<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission
{
    /**
     * Check bitmask permission from zaoga_ugrights table.
     * Usage: ->middleware('permission:members.list')
     * Bitmask: 1=List, 2=Add, 4=Edit, 8=Delete, 16=Export, 32=Import, 64=Print
     */
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = auth('api')->user();

        // Admin bypasses permission checks
        if ($user && $user->access_level === 'Admin') {
            return $next($request);
        }

        [$tableName, $action] = explode('.', $permission, 2);

        $actionBits = [
            'list' => 1, 'add' => 2, 'edit' => 4, 'delete' => 8,
            'export' => 16, 'import' => 32, 'print' => 64,
        ];

        $requiredBit = $actionBits[$action] ?? 0;

        // Get user's groups
        $groupIds = DB::table('zaoga_ugmembers')
            ->where('username', $user->username)
            ->pluck('group_id');

        if ($groupIds->isEmpty()) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied',
                'error_code' => 'ASSEMBLY_ACCESS_DENIED',
            ], 403);
        }

        // Check permission mask
        $hasPermission = DB::table('zaoga_ugrights')
            ->where('table_name', $tableName)
            ->whereIn('group_id', $groupIds)
            ->where(DB::raw("access_mask & {$requiredBit}"), '>', 0)
            ->exists();

        if (!$hasPermission) {
            return response()->json([
                'success' => false,
                'message' => 'Access denied',
                'error_code' => 'ASSEMBLY_ACCESS_DENIED',
            ], 403);
        }

        return $next($request);
    }
}
