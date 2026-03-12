<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class SundayServiceController extends Controller
{
    public function __construct(private AuditService $audit) {}

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'date' => 'required|date', 'speaker' => 'nullable|string|max:200',
            'topic' => 'nullable|string|max:500', 'summary_of_topic' => 'nullable|string',
            'new_believers' => 'nullable|integer|min:0', 'visitors' => 'nullable|integer|min:0',
            'attendance' => 'nullable|integer|min:0',
            'tithes' => 'nullable|numeric|min:0', 'freewill_offering' => 'nullable|numeric|min:0',
        ]);
        $user = auth('api')->user();

        // Unique date per assembly
        $exists = DB::table('sunday_services')->where('date', $data['date'])->where('assembly_id', $user->assembly_id)->exists();
        if ($exists) return response()->json(['success' => false, 'message' => 'Service already recorded for this date', 'error_code' => 'DUPLICATE_DATE'], 409);

        $id = DB::table('sunday_services')->insertGetId(array_merge($data, [
            'assembly_id' => $user->assembly_id, 'created_at' => now(),
        ]));
        $this->audit->log('service_recorded', 'sunday_services', $id);
        return response()->json(['success' => true, 'service_id' => $id], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $query = DB::table('sunday_services');
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        if ($from = $request->query('from')) $query->where('date', '>=', $from);
        if ($to = $request->query('to')) $query->where('date', '<=', $to);
        $query->orderByDesc('date');
        return response()->json(['success' => true, 'data' => $query->paginate(20)]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $service = DB::table('sunday_services')->where('service_id', $id)->first();
        if (!$service) abort(404);

        // Lock after 7 days
        if (now()->diffInDays($service->created_at) > 7) {
            return response()->json(['success' => false, 'message' => 'Record locked after 7 days', 'error_code' => 'RECORD_LOCKED'], 403);
        }

        $data = $request->validate([
            'speaker' => 'sometimes|string|max:200', 'topic' => 'sometimes|string|max:500',
            'summary_of_topic' => 'sometimes|string', 'new_believers' => 'sometimes|integer|min:0',
            'visitors' => 'sometimes|integer|min:0', 'attendance' => 'sometimes|integer|min:0',
            'tithes' => 'sometimes|numeric|min:0', 'freewill_offering' => 'sometimes|numeric|min:0',
        ]);
        DB::table('sunday_services')->where('service_id', $id)->update($data);
        return response()->json(['success' => true, 'message' => 'Service updated']);
    }
}
