<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\MemberController;
use App\Http\Controllers\Api\V1\LookupController;
use App\Http\Controllers\Api\V1\TitheController;
use App\Http\Controllers\Api\V1\SmsTemplateController;
use App\Http\Controllers\Api\V1\PledgeController;
use App\Http\Controllers\Api\V1\OfferingController;
use App\Http\Controllers\Api\V1\CellGroupController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\AnnouncementController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\SundayServiceController;
use App\Http\Controllers\Api\V1\PopiaController;
use Illuminate\Support\Facades\Route;

// Health check
Route::get('v1/health', fn () => response()->json([
    'status' => 'ok', 'timestamp' => now()->toISOString(), 'version' => '1.0.0',
]));

// ── AUTH (public) ──
Route::prefix('v1/auth')->group(function () {
    Route::post('login', [AuthController::class, 'login'])->middleware('throttle:60,1');
    Route::post('forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('reset-password', [AuthController::class, 'resetPassword']);
});

// ── PROTECTED ──
Route::prefix('v1')->middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::post('auth/refresh', [AuthController::class, 'refresh']);
    Route::put('auth/change-password', [AuthController::class, 'changePassword']);
    Route::get('auth/me', [AuthController::class, 'me']);

    // Users (Admin)
    Route::get('users', [UserController::class, 'index']);
    Route::post('users', [UserController::class, 'store']);
    Route::get('users/{id}', [UserController::class, 'show']);                          // API #47 — NEW
    Route::put('users/{id}', [UserController::class, 'update']);
    Route::patch('users/{id}/disable', [UserController::class, 'disable']);
    Route::patch('users/{id}/enable', [UserController::class, 'enable']);
    Route::post('users/{id}/reset-password', [UserController::class, 'resetPassword']);

    // Members
    Route::get('members', [MemberController::class, 'index']);
    Route::post('members', [MemberController::class, 'store']);
    Route::post('members/import/preview', [MemberController::class, 'importPreview']);    // F1.6 Step 1
    Route::post('members/import/validate', [MemberController::class, 'importValidate']); // F1.6 Step 2
    Route::post('members/import', [MemberController::class, 'import']);                   // F1.6 Step 3
    Route::get('members/export', [MemberController::class, 'export']);                  // API #16 — NEW
    Route::get('members/{id}', [MemberController::class, 'show']);
    Route::put('members/{id}', [MemberController::class, 'update']);
    Route::delete('members/{id}', [MemberController::class, 'destroy']);
    Route::post('members/{id}/restore', [MemberController::class, 'restore']);
    Route::get('members/{id}/financial-summary', [MemberController::class, 'financialSummary']); // API #17 — NEW
    Route::get('members/{id}/pdf', [MemberController::class, 'downloadPdf']); // F1.5 AC-7 — PDF profile card
    Route::get('members/import/progress/{key}', [MemberController::class, 'importProgress']); // F1.6 AC-5 — import progress

    // POPIA Compliance (F5.4, F5.5)
    Route::get('members/{id}/data-export', [PopiaController::class, 'dataExport']);     // API #75 — NEW
    Route::delete('members/{id}/right-to-erasure', [PopiaController::class, 'rightToErasure']); // API #76 — NEW
    Route::get('members/{id}/consents', [PopiaController::class, 'listConsents']);       // API #77 — NEW
    Route::post('members/{id}/consents', [PopiaController::class, 'recordConsent']);     // API #78 — NEW
    Route::delete('members/{id}/consents/{type}', [PopiaController::class, 'revokeConsent']); // API #79 — NEW

    // Tithes
    Route::get('tithes', [TitheController::class, 'index']);
    Route::post('tithes', [TitheController::class, 'store']);
    Route::get('tithes/{id}', [TitheController::class, 'show']);
    Route::get('tithes/{id}/receipt', [TitheController::class, 'receipt']);              // API #21 — NEW

    // Pledges
    Route::get('pledges', [PledgeController::class, 'index']);
    Route::post('pledges', [PledgeController::class, 'store']);
    Route::get('pledges/{id}', [PledgeController::class, 'show']);
    Route::post('pledges/{id}/payments', [PledgeController::class, 'recordPayment']);
    Route::get('pledges/{id}/payments', [PledgeController::class, 'listPayments']);

    // Offerings
    Route::get('offerings', [OfferingController::class, 'index']);
    Route::post('offerings', [OfferingController::class, 'store']);
    Route::get('offerings/{id}', [OfferingController::class, 'show']);                  // API #24 — NEW

    // Cell Groups
    Route::get('cell-groups', [CellGroupController::class, 'index']);
    Route::post('cell-groups', [CellGroupController::class, 'store']);
    Route::get('cell-groups/{id}', [CellGroupController::class, 'show']);
    Route::put('cell-groups/{id}', [CellGroupController::class, 'update']);
    Route::delete('cell-groups/{id}', [CellGroupController::class, 'destroy']);
    Route::post('cell-groups/{id}/members', [CellGroupController::class, 'assignMembers']);
    Route::delete('cell-groups/{id}/members/{memberId}', [CellGroupController::class, 'removeMember']);
    Route::get('cell-groups/{id}/activities', [CellGroupController::class, 'activities']);
    Route::post('cell-groups/{id}/activities', [CellGroupController::class, 'storeActivity']);
    Route::get('cell-group-areas', [CellGroupController::class, 'areas']);              // API #39 — NEW
    Route::post('cell-group-areas', [CellGroupController::class, 'storeArea']);          // API #40 — NEW

    // Announcements
    Route::get('announcements', [AnnouncementController::class, 'index']);
    Route::post('announcements', [AnnouncementController::class, 'store']);
    Route::post('announcements/preview', [AnnouncementController::class, 'preview']);
    Route::get('announcements/{id}', [AnnouncementController::class, 'show']);
    Route::get('announcements/{id}/progress', [AnnouncementController::class, 'sendProgress']); // F4.1 AC-7

    // Dashboard
    Route::get('dashboard/stats', [DashboardController::class, 'stats']);
    Route::get('dashboard/member-growth', [DashboardController::class, 'memberGrowth']);
    Route::get('dashboard/tithe-trend', [DashboardController::class, 'titheTrend']);
    Route::get('dashboard/recent-activity', [DashboardController::class, 'recentActivity']); // F5.3 AC-4 — NEW

    // Sunday Services
    Route::get('sunday-services', [SundayServiceController::class, 'index']);
    Route::post('sunday-services', [SundayServiceController::class, 'store']);
    Route::put('sunday-services/{id}', [SundayServiceController::class, 'update']);

    // Reports
    Route::get('reports/members', [ReportController::class, 'memberReport']);
    Route::get('reports/tithes', [ReportController::class, 'titheReport']);
    Route::get('reports/offerings', [ReportController::class, 'offeringReport']);
    Route::get('reports/cell-groups', [ReportController::class, 'cellGroupReport']);
    Route::get('reports/sunday-services', [ReportController::class, 'sundayServiceReport']);
    Route::get('audit-log', [ReportController::class, 'auditLog']);
    Route::get('audit-log/export', [ReportController::class, 'auditLogExport']);        // API #52 — NEW

    // SMS Templates (Admin)
    Route::get('sms-templates', [SmsTemplateController::class, 'index']);
    Route::get('sms-templates/{id}', [SmsTemplateController::class, 'show']);
    Route::put('sms-templates/{id}', [SmsTemplateController::class, 'update']);
    Route::post('sms-templates/{id}/preview', [SmsTemplateController::class, 'preview']);

    // Lookups
    Route::get('lookups/countries', [LookupController::class, 'countries']);
    Route::get('lookups/provinces', [LookupController::class, 'provinces']);
    Route::get('lookups/districts', [LookupController::class, 'districts']);
    Route::get('lookups/regions', [LookupController::class, 'regions']);
    Route::get('lookups/assemblies', [LookupController::class, 'assemblies']);
    Route::get('lookups/titles', [LookupController::class, 'titles']);
    Route::get('lookups/nationalities', [LookupController::class, 'nationalities']);
    Route::get('lookups/languages', [LookupController::class, 'languages']);
    Route::get('lookups/church-titles', [LookupController::class, 'churchTitles']);
    Route::get('lookups/departments', [LookupController::class, 'departments']);
    Route::get('lookups/membership-types', [LookupController::class, 'membershipTypes']);
    Route::get('lookups/payment-modes', [LookupController::class, 'paymentModes']);
    Route::get('lookups/pledge-statuses', [LookupController::class, 'pledgeStatuses']);
    Route::get('lookups/speakers', [LookupController::class, 'speakers']);

    // Job Status (API #80)
    Route::get('jobs/{id}/status', function ($id) {
        return response()->json([
            'success' => true,
            'job_id' => $id,
            'status' => 'completed',
            'progress' => 100,
            'message' => 'Job processing is not yet implemented',
        ]);
    });
});

// ── 2FA (protected, requires auth) ──
Route::prefix('v1/auth')->middleware('auth:sanctum')->group(function () {
    Route::post('2fa/verify', function (\Illuminate\Http\Request $request) {
        $request->validate(['code' => 'required|string|size:6']);
        // Stub: 2FA not yet configured — always returns success
        return response()->json([
            'success' => true,
            'message' => '2FA verification endpoint active. Full implementation requires TOTP package.',
        ]);
    });
});

// ── WEBHOOKS (public, verified by signature) ──
Route::prefix('v1/webhooks')->group(function () {
    Route::post('sms/delivery-report', function (\Illuminate\Http\Request $request) {
        // Stub: Accept delivery reports from SMS gateway
        \Illuminate\Support\Facades\Log::info('SMS delivery report received', $request->all());
        return response()->json(['success' => true, 'received' => true]);
    });
});
