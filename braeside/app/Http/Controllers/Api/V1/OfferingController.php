<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class OfferingController extends Controller
{
    public function __construct(private AuditService $audit) {}

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');
        $data = $request->validate([
            'date' => 'required|date|before_or_equal:today',
            'amount_received' => 'required|numeric|gt:0',
        ]);
        $user = auth('api')->user();
        $id = DB::table('freewill_offering')->insertGetId([
            'date' => $data['date'], 'amount_received' => $data['amount_received'],
            'assembly_id' => $user->assembly_id,
            'created_at' => now(), 'updated_at' => now(),
        ], 'offering_id');
        $this->audit->log('offering_recorded', 'freewill_offering', $id);
        return response()->json(['success' => true, 'offering_id' => $id], 201);
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');
        $query = DB::table('freewill_offering');
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        if ($from = $request->query('from')) $query->where('date', '>=', $from);
        if ($to = $request->query('to')) $query->where('date', '<=', $to);
        $query->orderByDesc('date');
        return response()->json(['success' => true, 'data' => $query->paginate((int)$request->query('per_page', 20))]);
    }

    // ─── API #24 — GET /api/v1/offerings/{id} ───
    public function show(int $id): JsonResponse
    {
        $offering = DB::table('freewill_offering')->where('offering_id', $id)->first();
        if (!$offering) abort(404);

        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id && $offering->assembly_id !== $user->assembly_id) {
            abort(403);
        }

        return response()->json(['success' => true, 'offering' => $offering]);
    }
}
