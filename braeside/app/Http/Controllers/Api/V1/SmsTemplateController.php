<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class SmsTemplateController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('manage-users');
        $templates = DB::table('sms_templates')->get();
        return response()->json(['success' => true, 'data' => $templates]);
    }

    public function show(int $id): JsonResponse
    {
        Gate::authorize('manage-users');
        $template = DB::table('sms_templates')->find($id);
        if (!$template) abort(404);
        return response()->json(['success' => true, 'data' => $template]);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $data = $request->validate([
            'content' => 'required|string',
            'subject' => 'nullable|string|max:200',
            'max_length' => 'nullable|integer',
            'active' => 'nullable|boolean',
        ]);

        DB::table('sms_templates')->where('id', $id)->update(array_merge($data, ['updated_at' => now()]));

        return response()->json(['success' => true, 'message' => 'Template updated']);
    }

    public function preview(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $template = DB::table('sms_templates')->find($id);
        if (!$template) abort(404);

        $sampleData = $request->validate([
            'name' => 'nullable|string',
            'surname' => 'nullable|string',
            'amount' => 'nullable|numeric',
            'date' => 'nullable|string',
            'receipt' => 'nullable|string',
            'assembly' => 'nullable|string',
            'purpose' => 'nullable|string',
            'due_date' => 'nullable|string',
            'message' => 'nullable|string',
        ]);

        $content = $template->content;
        foreach ($sampleData as $key => $value) {
            $content = str_replace("{{{$key}}}", $value ?? '', $content);
        }

        return response()->json([
            'success' => true,
            'rendered' => $content,
            'character_count' => strlen($content),
        ]);
    }
}
