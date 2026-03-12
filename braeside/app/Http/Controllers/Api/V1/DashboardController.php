<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    // S5.6 — GET /api/v1/dashboard/stats
    public function stats(): JsonResponse
    {
        $user = auth('api')->user();
        $cacheKey = "dashboard.stats.{$user->assembly_id}";

        $data = Cache::remember($cacheKey, 300, function () use ($user) {
            $membersQ = DB::table('people_info')->whereNull('deleted_at');
            $tithesQ = DB::table('tithing');
            $offeringsQ = DB::table('freewill_offering');
            $cellQ = DB::table('cell_groups')->whereNull('deleted_at');
            $pledgesQ = DB::table('pledges')->where('pledge_status', 'Open');

            if ($user->access_level !== 'Admin' && $user->assembly_id) {
                $membersQ->where('assembly_id', $user->assembly_id);
                $tithesQ->where('assembly_id', $user->assembly_id);
                $offeringsQ->where('assembly_id', $user->assembly_id);
                $cellQ->where('assembly_id', $user->assembly_id);
                $pledgesQ->where('assembly_id', $user->assembly_id);
            }

            return [
                'total_members' => (clone $membersQ)->count(),
                'new_members_this_month' => (clone $membersQ)->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)->count(),
                'total_tithes_this_month' => (clone $tithesQ)->whereMonth('date_paid', now()->month)->whereYear('date_paid', now()->year)->sum('amount'),
                'total_offerings_this_month' => (clone $offeringsQ)->whereMonth('date', now()->month)->whereYear('date', now()->year)->sum('amount_received'),
                'active_cell_groups' => (clone $cellQ)->count(),
                'pending_pledges' => (clone $pledgesQ)->count(),
            'new_believers_this_month' => (clone $membersQ)->where('membership_type', 'New Believer')
                ->whereMonth('created_at', now()->month)->whereYear('created_at', now()->year)->count(),
            ];
        });

        return response()->json(['success' => true, 'data' => $data]);
    }

    // S5.7 — GET /api/v1/dashboard/member-growth
    public function memberGrowth(): JsonResponse
    {
        $user = auth('api')->user();
        $data = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $month = $date->format('Y-m');
            $query = DB::table('people_info')->whereNull('deleted_at')
                ->whereMonth('join_date', $date->month)->whereYear('join_date', $date->year);
            if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
            $totalQ = DB::table('people_info')->whereNull('deleted_at')
                ->where('join_date', '<=', $date->endOfMonth());
            if ($user->access_level !== 'Admin' && $user->assembly_id) $totalQ->where('assembly_id', $user->assembly_id);
            $data[] = ['month' => $month, 'new_members' => $query->count(), 'total_members' => $totalQ->count()];
        }
        return response()->json(['success' => true, 'data' => $data]);
    }

    // S5.8 — GET /api/v1/dashboard/tithe-trend
    public function titheTrend(): JsonResponse
    {
        $user = auth('api')->user();
        $data = [];
        for ($i = 11; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $month = $date->format('Y-m');
            $query = DB::table('tithing')
                ->whereMonth('date_paid', $date->month)->whereYear('date_paid', $date->year);
            if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
            $data[] = ['month' => $month, 'total' => $query->sum('amount'), 'count' => $query->count()];
        }
        return response()->json(['success' => true, 'data' => $data]);
    }

    // ─── F5.3 AC-4 — GET /api/v1/dashboard/recent-activity ───
    public function recentActivity(): JsonResponse
    {
        $user = auth('api')->user();
        $query = DB::table('audit_logs')->orderByDesc('created_at')->limit(10);
        if ($user->access_level !== 'Admin' && $user->assembly_id) {
            $query->where('assembly_id', $user->assembly_id);
        }
        return response()->json(['success' => true, 'data' => $query->get()]);
    }
}
