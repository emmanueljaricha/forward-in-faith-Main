<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class CellGroupController extends Controller
{
    public function __construct(private AuditService $audit) {}

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-cell-groups');
        $query = DB::table('cell_groups')->whereNull('deleted_at');
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        $groups = $query->get()->map(function ($g) {
            $g->member_count = DB::table('tb_cellgroupmembers')->where('group_id', $g->group_id)->count();
            return $g;
        });
        return response()->json(['success' => true, 'data' => $groups]);
    }

    public function show(int $id): JsonResponse
    {
        $group = DB::table('cell_groups')->where('group_id', $id)->first();
        if (!$group) abort(404);
        $members = DB::table('tb_cellgroupmembers as cgm')
            ->join('people_info as p', 'cgm.member_id', '=', 'p.member_id')
            ->where('cgm.group_id', $id)
            ->select('p.member_id', 'p.name', 'p.surname', 'p.cell', 'p.email')
            ->get();
        $activities = DB::table('cell_group_activities')
            ->where('group_id', $id)->orderByDesc('date')->limit(10)->get();
        return response()->json(['success' => true, 'group' => $group, 'members' => $members, 'activities' => $activities]);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-cell-groups');
        $data = $request->validate(['group_name' => 'required|string|max:200']);
        $user = auth('api')->user();
        $id = DB::table('cell_groups')->insertGetId([
            'group_name' => $data['group_name'],
            'assembly_id' => $user->assembly_id,
            'created_at' => now(), 'updated_at' => now(),
        ], 'group_id');
        $this->audit->log('cellgroup_created', 'cell_groups', $id);
        return response()->json(['success' => true, 'group_id' => $id], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-cell-groups');
        $data = $request->validate(['group_name' => 'sometimes|string|max:200', 'leader_id' => 'nullable|integer', 'area_id' => 'nullable|integer']);
        DB::table('cell_groups')->where('group_id', $id)->update(array_merge($data, ['updated_at' => now()]));
        return response()->json(['success' => true, 'message' => 'Group updated']);
    }

    public function destroy(int $id): JsonResponse
    {
        Gate::authorize('manage-cell-groups');
        DB::table('cell_groups')->where('group_id', $id)->update(['deleted_at' => now()]);
        $this->audit->log('cellgroup_deleted', 'cell_groups', $id);
        return response()->json(['success' => true, 'message' => 'Group deleted']);
    }

    // S4.9 — Assign members
    public function assignMembers(Request $request, int $id): JsonResponse
    {
        $data = $request->validate(['member_ids' => 'required|array', 'member_ids.*' => 'integer|exists:people_info,member_id']);
        foreach ($data['member_ids'] as $memberId) {
            DB::table('tb_cellgroupmembers')->where('member_id', $memberId)->delete();
            DB::table('tb_cellgroupmembers')->insert(['group_id' => $id, 'member_id' => $memberId, 'created_at' => now()]);
        }
        return response()->json(['success' => true, 'message' => count($data['member_ids']) . ' members assigned']);
    }

    public function removeMember(int $groupId, int $memberId): JsonResponse
    {
        DB::table('tb_cellgroupmembers')->where('group_id', $groupId)->where('member_id', $memberId)->delete();
        return response()->json(['success' => true, 'message' => 'Member removed from group']);
    }

    // S4.10 — Activities
    public function storeActivity(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date', 'theme' => 'nullable|string|max:200',
            'summary' => 'nullable|string', 'attendance' => 'nullable|integer|min:0',
            'new_believers' => 'nullable|integer|min:0', 'visitors' => 'nullable|integer|min:0',
            'freewill_offering' => 'nullable|numeric|min:0',
        ]);
        // Remap validated key to match DB column name
        if (isset($data['attendance'])) {
            $data['attendance_register'] = $data['attendance'];
            unset($data['attendance']);
        }
        DB::table('cell_group_activities')->insert(array_merge($data, ['group_id' => $id, 'created_at' => now()]));
        return response()->json(['success' => true, 'message' => 'Activity recorded'], 201);
    }

    public function activities(int $id): JsonResponse
    {
        $activities = DB::table('cell_group_activities')->where('group_id', $id)->orderByDesc('date')->paginate(20);
        return response()->json(['success' => true, 'data' => $activities]);
    }

    // ─── API #39 — GET /api/v1/cell-group-areas ───
    public function areas(): JsonResponse
    {
        $areas = DB::table('cell_group_areas')->get();
        return response()->json(['success' => true, 'data' => $areas]);
    }

    // ─── API #40 — POST /api/v1/cell-group-areas ───
    public function storeArea(Request $request): JsonResponse
    {
        Gate::authorize('manage-cell-groups');
        $data = $request->validate(['area_name' => 'required|string|max:200']);
        $user = auth('api')->user();
        $id = DB::table('cell_group_areas')->insertGetId([
            'area_name' => $data['area_name'],
            'assembly_id' => $user->assembly_id,
            'created_at' => now(),
        ]);
        return response()->json(['success' => true, 'area_id' => $id], 201);
    }
}
