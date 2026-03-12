<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Barryvdh\DomPDF\Facade\Pdf;

class ReportController extends Controller
{
    // ── Helper: stream CSV download ──
    private function streamCsv(string $filename, array $headings, $rows, callable $mapper)
    {
        $headers = ['Content-Type' => 'text/csv', 'Content-Disposition' => "attachment; filename=\"{$filename}\""];
        return response()->stream(function () use ($headings, $rows, $mapper) {
            $out = fopen('php://output', 'w');
            fwrite($out, "\xEF\xBB\xBF"); // BOM
            fputcsv($out, $headings);
            foreach ($rows as $row) { fputcsv($out, $mapper($row)); }
            fclose($out);
        }, 200, $headers);
    }

    // S6.1 — GET /api/v1/reports/members
    public function memberReport(Request $request)
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('people_info')->whereNull('deleted_at')
            ->whereBetween('join_date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        if ($t = $request->query('membership_type')) $query->whereIn('membership_type', explode(',', $t));
        if ($g = $request->query('gender')) $query->whereIn('gender', explode(',', $g));
        if ($s = $request->query('status_level')) $query->whereIn('status_level', explode(',', $s));
        if ($ct = $request->query('church_title')) $query->whereIn('church_title', explode(',', $ct));
        if ($aid = $request->query('assembly_id')) $query->whereIn('assembly_id', explode(',', $aid));

        $format = $request->query('format');
        if ($format === 'pdf') {
            $members = (clone $query)->limit(500)->get();
            $pdf = Pdf::loadView('reports.members', [
                'members' => $members,
                'filters' => $request->only(['from', 'to', 'membership_type', 'gender', 'status_level']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            $pdf->setPaper('a4', 'landscape');
            return $pdf->download('members_report.pdf');
        }
        if ($format === 'xlsx') {
            $members = (clone $query)->limit(500)->get();
            return $this->streamCsv('members_report.xlsx',
                ['Name', 'Surname', 'Email', 'Cell', 'Gender', 'Join Date', 'Type', 'Status', 'Church Title', 'Assembly'],
                $members, fn($m) => [$m->name, $m->surname, $m->email, $m->cell, $m->gender, $m->join_date, $m->membership_type, $m->status_level, $m->church_title, $m->assembly]
            );
        }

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
    public function titheReport(Request $request)
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('tithing')->whereBetween('date_paid', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        $total = (clone $query)->sum('amount');

        $format = $request->query('format');
        if ($format === 'pdf') {
            $tithes = (clone $query)->limit(500)->get();
            $monthly = DB::table('tithing')->whereBetween('date_paid', [$request->query('from'), $request->query('to')])
                ->selectRaw("DATE_FORMAT(date_paid, '%Y-%m') as month, SUM(amount) as total, COUNT(*) as count")
                ->groupByRaw("DATE_FORMAT(date_paid, '%Y-%m')")->orderBy('month')->get();
            $pdf = Pdf::loadView('reports.tithes', [
                'tithes' => $tithes, 'total' => $total, 'monthly' => $monthly,
                'filters' => $request->only(['from', 'to']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            return $pdf->download('tithe_report.pdf');
        }
        if ($format === 'xlsx') {
            $tithes = (clone $query)->limit(500)->get();
            return $this->streamCsv('tithe_report.xlsx',
                ['Member', 'Date Paid', 'Amount', 'Payment Mode', 'Receipt No', 'Assembly'],
                $tithes, fn($t) => [($t->firstname ?? '') . ' ' . ($t->surname ?? ''), $t->date_paid, $t->amount, $t->payment_mode ?? '', $t->receipt ?? '', $t->assembly ?? '']
            );
        }

        $tithes = (clone $query)->paginate(50);
        $monthly = DB::table('tithing')->whereBetween('date_paid', [$request->query('from'), $request->query('to')])
            ->selectRaw("DATE_FORMAT(date_paid, '%Y-%m') as month, SUM(amount) as total, COUNT(*) as count")
            ->groupByRaw("DATE_FORMAT(date_paid, '%Y-%m')")->orderBy('month')->get();
        return response()->json(['success' => true, 'data' => $tithes, 'summary' => [
            'total_amount' => $total, 'monthly_trend' => $monthly,
        ]]);
    }

    // S6.3 — GET /api/v1/reports/offerings
    public function offeringReport(Request $request)
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('freewill_offering')->whereBetween('date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        $total = (clone $query)->sum('amount_received');

        $format = $request->query('format');
        if ($format === 'pdf') {
            $offerings = (clone $query)->limit(500)->get();
            $pdf = Pdf::loadView('reports.offerings', [
                'offerings' => $offerings, 'total' => $total,
                'filters' => $request->only(['from', 'to']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            return $pdf->download('offering_report.pdf');
        }
        if ($format === 'xlsx') {
            $offerings = (clone $query)->limit(500)->get();
            return $this->streamCsv('offering_report.xlsx',
                ['Date', 'Amount Received', 'Assembly'],
                $offerings, fn($o) => [$o->date, $o->amount_received, $o->assembly ?? '']
            );
        }

        return response()->json(['success' => true, 'data' => $query->paginate(50), 'summary' => ['total' => $total]]);
    }

    // S6.4 — GET /api/v1/reports/cell-groups
    public function cellGroupReport(Request $request)
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $groups = DB::table('cell_groups as cg')->whereNull('cg.deleted_at')
            ->leftJoin('cell_group_activities as a', function ($j) use ($request) {
                $j->on('cg.group_id', '=', 'a.group_id')
                  ->whereBetween('a.date', [$request->query('from'), $request->query('to')]);
            })
            ->selectRaw('cg.group_id, cg.group_name, COUNT(a.id) as meeting_count, AVG(a.attendance_register) as avg_attendance, SUM(COALESCE(a.new_believers, 0)) as total_new_believers, SUM(COALESCE(a.visitors, 0)) as total_visitors')
            ->groupBy('cg.group_id', 'cg.group_name')->get();

        $format = $request->query('format');
        if ($format === 'pdf') {
            $pdf = Pdf::loadView('reports.cell-groups', [
                'groups' => $groups,
                'filters' => $request->only(['from', 'to']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            return $pdf->download('cell_group_report.pdf');
        }
        if ($format === 'xlsx') {
            return $this->streamCsv('cell_group_report.xlsx',
                ['Group Name', 'Meetings', 'Avg Attendance', 'New Believers', 'Visitors', 'Status'],
                $groups, fn($g) => [$g->group_name, $g->meeting_count, round($g->avg_attendance ?? 0, 1), $g->total_new_believers, $g->total_visitors, $g->meeting_count == 0 ? 'INACTIVE' : 'Active']
            );
        }

        return response()->json(['success' => true, 'data' => $groups]);
    }

    // S6.5 — GET /api/v1/reports/sunday-services
    public function sundayServiceReport(Request $request)
    {
        $request->validate(['from' => 'required|date', 'to' => 'required|date']);
        $query = DB::table('sunday_services')->whereBetween('date', [$request->query('from'), $request->query('to')]);
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);

        $format = $request->query('format');
        if ($format === 'pdf') {
            $services = (clone $query)->limit(500)->orderByDesc('date')->get();
            $pdf = Pdf::loadView('reports.sunday-services', [
                'services' => $services,
                'filters' => $request->only(['from', 'to']),
                'generated_at' => now()->format('Y-m-d H:i'),
            ]);
            return $pdf->download('sunday_services_report.pdf');
        }
        if ($format === 'xlsx') {
            $services = (clone $query)->limit(500)->orderByDesc('date')->get();
            return $this->streamCsv('sunday_services_report.xlsx',
                ['Date', 'Speaker', 'Topic', 'Attendance', 'New Believers', 'Visitors', 'Tithes', 'Offering'],
                $services, fn($s) => [$s->date, $s->speaker ?? '', $s->topic ?? '', $s->attendance ?? 0, $s->new_believers ?? 0, $s->visitors ?? 0, $s->tithes ?? 0, $s->offering ?? 0]
            );
        }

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
    public function auditLogExport(Request $request)
    {
        Gate::authorize('view-audit');
        $query = DB::table('audit_logs');
        if ($from = $request->query('from')) $query->where('created_at', '>=', $from);
        if ($to = $request->query('to')) $query->where('created_at', '<=', $to);
        if ($u = $request->query('user')) $query->where('user_name', 'like', "%{$u}%");
        if ($t = $request->query('table')) $query->where('table_name', $t);
        if ($a = $request->query('action')) $query->where('action', $a);
        $entries = $query->orderByDesc('created_at')->limit(5000)->get();

        $format = $request->query('format', 'json');

        if ($format === 'csv') {
            return $this->streamCsv('audit_log.csv',
                ['DateTime', 'User', 'IP', 'Table', 'Action', 'Record ID', 'Old Values', 'New Values'],
                $entries, fn($e) => [$e->created_at, $e->user_name, $e->ip_address, $e->table_name, $e->action, $e->record_id, $e->old_values, $e->new_values]
            );
        }
        if ($format === 'pdf') {
            $pdf = Pdf::loadView('reports.audit-log', ['entries' => $entries]);
            $pdf->setPaper('a4', 'landscape');
            return $pdf->download('audit_log.pdf');
        }

        return response()->json(['success' => true, 'data' => $entries, 'total' => $entries->count()]);
    }
}
