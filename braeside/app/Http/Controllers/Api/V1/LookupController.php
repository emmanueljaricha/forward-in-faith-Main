<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class LookupController extends Controller
{
    // ─── S2.7 — Geographic cascading lookups ───

    public function countries(): JsonResponse
    {
        $data = Cache::remember('lookups.countries', 3600, fn() =>
            DB::table('tb_country')->select('country_id as id', 'country_name as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function provinces(Request $request): JsonResponse
    {
        $request->validate(['country_id' => 'required|integer']);
        $data = DB::table('tb_province')
            ->where('country_id', $request->query('country_id'))
            ->select('province_id as id', 'province_name as name')
            ->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function districts(Request $request): JsonResponse
    {
        $request->validate(['province_id' => 'required|integer']);
        $data = DB::table('tb_district')
            ->where('province_id', $request->query('province_id'))
            ->select('district_id as id', 'district_name as name')
            ->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function regions(Request $request): JsonResponse
    {
        $request->validate(['district_id' => 'required|integer']);
        $data = DB::table('tb_region')
            ->where('district_id', $request->query('district_id'))
            ->select('region_id as id', 'region_name as name')
            ->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function assemblies(Request $request): JsonResponse
    {
        $request->validate(['region_id' => 'required|integer']);
        $data = DB::table('tb_assembly')
            ->where('region_id', $request->query('region_id'))
            ->select('assembly_id as id', 'assembly_name as name')
            ->get();
        return response()->json(['success' => true, 'data' => $data]);
    }

    // ─── S2.8 — Reference lookups (cached 60 min) ───

    public function titles(): JsonResponse
    {
        $data = Cache::remember('lookups.titles', 3600, fn() =>
            DB::table('tb_title')->select('id', 'title_name as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function nationalities(): JsonResponse
    {
        $data = Cache::remember('lookups.nationalities', 3600, fn() =>
            DB::table('nationality')->select('id', 'nationality as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function languages(): JsonResponse
    {
        $data = Cache::remember('lookups.languages', 3600, fn() =>
            DB::table('language')->select('id', 'language as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function churchTitles(): JsonResponse
    {
        $data = Cache::remember('lookups.churchTitles', 3600, fn() =>
            DB::table('church_title')->select('id', 'church_title as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function departments(Request $request): JsonResponse
    {
        $query = DB::table('department')->select('id', 'department as name');
        if ($request->query('assembly_id')) {
            $query->where('assembly_id', $request->query('assembly_id'));
        }
        return response()->json(['success' => true, 'data' => $query->get()]);
    }

    public function membershipTypes(): JsonResponse
    {
        $data = Cache::remember('lookups.membershipTypes', 3600, fn() =>
            DB::table('membership_type')->select('id', 'member_status as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function paymentModes(): JsonResponse
    {
        $data = Cache::remember('lookups.paymentModes', 3600, fn() =>
            DB::table('payment_mode')->select('id', 'payment_mode as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function pledgeStatuses(): JsonResponse
    {
        $data = Cache::remember('lookups.pledgeStatuses', 3600, fn() =>
            DB::table('pledge_status')->select('id', 'pledge_status as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }

    public function speakers(): JsonResponse
    {
        $data = Cache::remember('lookups.speakers', 3600, fn() =>
            DB::table('speakers')->select('speaker_id as id', 'speaker as name')->get()
        );
        return response()->json(['success' => true, 'data' => $data]);
    }
}
