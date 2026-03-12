<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ReportController extends Controller
{
    // S6.1 — GET /api/v1/reports/members
    public function memberReport(Request $request): JsonResponse
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('people_info')->whereNull('deleted_at')
            ->whereBetween('join_date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        if ($t = $request->query('membership_type')) $query->where('membership_type', $t);
        if ($g = $request->query('gender')) $query->where('gender', $g);
        if ($s = $request->query('status_level')) $query->where('status_level', $s);

        $members = $query->paginate(50);
        $byType = DB::table('people_info')->whereNull('deleted_at')
            ->whereBetween('join_date', [$request->query('from'), $request->query('to')])
            ->selectRaw('membership_type, COUNT(*) as count')->groupBy('membership_type')->get();
        $byGender = DB::table('people_info')->whereNull('deleted_at')
            ->whereBetween('join_date', [$request->query('from'), $request->query('to')])
            ->selectRaw('gender, COUNT(*) as count')->groupBy('gender')->get();

        return response()->json(['success' => true, 'data' => $members, 'summary' => [
            'total' => $members->total(), 'by_type' => $byType, 'by_gender' => $byGender,
        ]]);
    }

    // S6.2 — GET /api/v1/reports/tithes
    public function titheReport(Request $request): JsonResponse
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('tithing')->whereBetween('date_paid', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);

        $tithes = (clone $query)->paginate(50);
        $total = (clone $query)->sum('amount');
        $monthly = DB::table('tithing')->whereBetween('date_paid', [$request->query('from'), $request->query('to')])
            ->selectRaw("DATE_FORMAT(date_paid, '%Y-%m') as month, SUM(amount) as total, COUNT(*) as count")
            ->groupByRaw("DATE_FORMAT(date_paid, '%Y-%m')")->orderBy('month')->get();

        return response()->json(['success' => true, 'data' => $tithes, 'summary' => [
            'total_amount' => $total, 'monthly_trend' => $monthly,
        ]]);
    }

    // S6.3 — GET /api/v1/reports/offerings
    public function offeringReport(Request $request): JsonResponse
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('freewill_offering')->whereBetween('date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        $total = (clone $query)->sum('amount_received');
        return response()->json(['success' => true, 'data' => $query->paginate(50), 'summary' => ['total' => $total]]);
    }

    // S6.4 — GET /api/v1/reports/cell-groups
    public function cellGroupReport(Request $request): JsonResponse
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $groups = DB::table('cell_groups as cg')->whereNull('cg.deleted_at')
            ->leftJoin('cell_group_activities as a', function ($j) use ($request) {
                $j->on('cg.group_id', '=', 'a.group_id')
                  ->whereBetween('a.date', [$request->query('from'), $request->query('to')]);
            })
            ->selectRaw('cg.group_id, cg.group_name, COUNT(a.id) as meeting_count, AVG(a.attendance_register) as avg_attendance, SUM(COALESCE(a.new_believers, 0)) as total_new_believers, SUM(COALESCE(a.visitors, 0)) as total_visitors')
            ->groupBy('cg.group_id', 'cg.group_name')->get();
        return response()->json(['success' => true, 'data' => $groups]);
    }

    // S6.5 — GET /api/v1/reports/sunday-services
    public function sundayServiceReport(Request $request): JsonResponse
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('sunday_services')->whereBetween('date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        return response()->json(['success' => true, 'data' => $query->orderByDesc('date')->paginate(50)]);
    }

    // S6.9 — GET /api/v1/audit-log
    public function auditLog(Request $request): JsonResponse
    {
        Gate::authorize('view-audit');
        $query = DB::table('audit_logs');
        if ($from = $request->query('from')) $query->where('created_at', '>=', $from);
        if ($to = $request->query('to')) $query->where('created_at', '<=', $to);
        if ($u = $request->query('user')) $query->where('user_name', 'like', "%{$u}%");
        if ($t = $request->query('table')) $query->where('table_name', $t);
        if ($a = $request->query('action')) $query->where('action', $a);
        $query->orderByDesc('created_at');
        return response()->json(['success' => true, 'data' => $query->paginate(50)]);
    }

    // ─── API #52 — GET /api/v1/audit-log/export ───
    public function auditLogExport(Request $request): JsonResponse
    {
        Gate::authorize('view-audit');
        $query = DB::table('audit_logs');
        if ($from = $request->query('from')) $query->where('created_at', '>=', $from);
        if ($to = $request->query('to')) $query->where('created_at', '<=', $to);
        if ($u = $request->query('user')) $query->where('user_name', 'like', "%{$u}%");
        if ($t = $request->query('table')) $query->where('table_name', $t);
        if ($a = $request->query('action')) $query->where('action', $a);
        $query->orderByDesc('created_at');

        $entries = $query->limit(5000)->get();

        return response()->json([
            'success' => true,
            'data' => $entries,
            'total' => $entries->count(),
            'format' => $request->query('format', 'json'),
        ]);
    }
}
