<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\Member;
use App\Services\AuditService;
use App\Services\SmsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class PledgeController extends Controller
{
    public function __construct(private AuditService $audit) {}

    // S4.1 — POST /api/v1/pledges
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');
        $data = $request->validate([
            'member_id' => 'required|integer|exists:people_info,member_id',
            'amount_pledged' => 'required|numeric|gt:0',
            'date' => 'required|date',
            'date_to_honour_pledge' => 'nullable|date|after:today',
            'pledge_towards' => 'required|string|max:200',
        ]);

        $member = Member::findOrFail($data['member_id']);
        if ($member->status_level !== 'Active') {
            return response()->json(['success' => false, 'message' => 'Member is inactive', 'error_code' => 'MEMBER_INACTIVE'], 400);
        }

        $user = auth('api')->user();
        $pledgeId = DB::table('pledges')->insertGetId([
            'member_id' => $member->member_id, 'firstname' => $member->name, 'surname' => $member->surname,
            'date' => $data['date'], 'amount_pledged' => $data['amount_pledged'],
            'balance_due' => $data['amount_pledged'], 'payments_to_date' => 0,
            'pledge_towards' => $data['pledge_towards'], 'pledge_status' => 'Open',
            'date_to_honour_pledge' => $data['date_to_honour_pledge'] ?? null,
            'receipted_by' => "{$user->firstname} {$user->surname}",
            'assembly_id' => $member->assembly_id,
            'created_at' => now(), 'updated_at' => now(),
        ], 'pledge_id');

        $this->audit->log('pledge_created', 'pledges', $pledgeId);

        // F2.3 AC-4 — SMS notification on pledge creation
        $this->sendPledgeSms($member, "Dear {$member->name}, your pledge of ZAR " . number_format($data['amount_pledged'], 2) . " towards {$data['pledge_towards']} has been recorded." . ($data['date_to_honour_pledge'] ? " Due: {$data['date_to_honour_pledge']}." : '') . " God bless you.");

        return response()->json(['success' => true, 'pledge_id' => $pledgeId], 201);
    }

    // S4.2 — GET /api/v1/pledges
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-finance');
        $query = DB::table('pledges');
        $user = auth('api')->user();
        if ($user->access_level !== 'Admin' && $user->assembly_id) $query->where('assembly_id', $user->assembly_id);
        if ($id = $request->query('member_id')) $query->where('member_id', $id);
        if ($s = $request->query('pledge_status')) $query->where('pledge_status', $s);
        if ($t = $request->query('pledge_towards')) $query->where('pledge_towards', $t);
        if ($from = $request->query('from')) $query->where('date', '>=', $from);
        if ($to = $request->query('to')) $query->where('date', '<=', $to);
        $query->orderBy('date', 'desc');
        return response()->json(['success' => true, 'data' => $query->paginate((int)$request->query('per_page', 20))]);
    }

    // S4.3 — GET /api/v1/pledges/{id}
    public function show(int $id): JsonResponse
    {
        $pledge = DB::table('pledges')->where('pledge_id', $id)->first();
        if (!$pledge) abort(404);
        $payments = DB::table('honour_pledge')->where('pledge_id', $id)->orderByDesc('date')->get();
        $progress = $pledge->amount_pledged > 0 ? round(($pledge->payments_to_date / $pledge->amount_pledged) * 100, 1) : 0;
        return response()->json(['success' => true, 'pledge' => $pledge, 'payments' => $payments, 'progress_percent' => $progress]);
    }

    // S4.4 — POST /api/v1/pledges/{id}/payments
    public function recordPayment(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-finance');
        $data = $request->validate(['amount_paid' => 'required|numeric|gt:0', 'date' => 'required|date']);

        $pledge = DB::table('pledges')->where('pledge_id', $id)->first();
        if (!$pledge) abort(404);
        if ($data['amount_paid'] > $pledge->balance_due) {
            return response()->json(['success' => false, 'message' => 'Payment exceeds balance due', 'error_code' => 'INSUFFICIENT_BALANCE'], 400);
        }

        $member = Member::find($pledge->member_id);
        $user = auth('api')->user();

        // Generate receipt
        $code = strtoupper(substr($member->assembly ?? 'BR', 0, 2));
        $prefix = "RCPT-{$code}-" . date('Y-m');
        $maxReceipt = DB::table('honour_pledge')->where('receipt_no', 'like', "{$prefix}%")->max('receipt_no');
        $seq = $maxReceipt ? ((int)substr($maxReceipt, -5) + 1) : 1;
        $receipt = "{$prefix}-" . str_pad($seq, 5, '0', STR_PAD_LEFT);

        DB::table('honour_pledge')->insert([
            'pledge_id' => $id, 'member_id' => $pledge->member_id,
            'firstname' => $member->name, 'surname' => $member->surname,
            'amount_paid' => $data['amount_paid'], 'date' => $data['date'],
            'receipt_no' => $receipt, 'receipted_by' => "{$user->firstname} {$user->surname}",
            'assembly_id' => $pledge->assembly_id, 'created_at' => now(),
        ]);

        $newBalance = $pledge->balance_due - $data['amount_paid'];
        $newPaid = $pledge->payments_to_date + $data['amount_paid'];
        $status = $newBalance <= 0 ? 'Honoured' : 'Open';

        DB::table('pledges')->where('pledge_id', $id)->update([
            'balance_due' => $newBalance, 'payments_to_date' => $newPaid,
            'pledge_status' => $status, 'updated_at' => now(),
        ]);

        $this->audit->log('pledge_payment', 'honour_pledge', $id);

        // F2.4 AC-5 — SMS receipt on pledge payment
        $this->sendPledgeSms($member, "Dear {$member->name}, your payment of ZAR " . number_format($data['amount_paid'], 2) . " towards pledge #{$id} has been received. Receipt: {$receipt}. Balance: ZAR " . number_format($newBalance, 2) . "." . ($status === 'Honoured' ? ' Your pledge is now fully honoured!' : ''));

        return response()->json(['success' => true, 'receipt' => $receipt, 'balance_due' => $newBalance, 'pledge_status' => $status], 201);
    }

    // S4.5 — GET /api/v1/pledges/{id}/payments
    public function listPayments(int $id): JsonResponse
    {
        $payments = DB::table('honour_pledge')->where('pledge_id', $id)->orderByDesc('date')->get();
        return response()->json(['success' => true, 'data' => $payments]);
    }

    /**
     * Send pledge SMS if member has cell + consent.
     */
    private function sendPledgeSms(Member $member, string $message): void
    {
        if (empty($member->cell)) return;
        try {
            $hasConsent = DB::table('consents')
                ->where('member_id', $member->member_id)
                ->where('type', 'sms')
                ->whereNull('revoked_at')
                ->exists();
            if (!$hasConsent) return;
            app(SmsService::class)->send($member->cell, $message);
        } catch (\Throwable $e) {
            \Log::warning("PledgeSMS failed for member #{$member->member_id}: {$e->getMessage()}");
        }
    }
}
