<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;

class UserController extends Controller
{
    // ─────────────────────────────────────────────────────
    // S1.6 — GET /api/v1/users
    // ─────────────────────────────────────────────────────
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');

        $query = User::query()
            ->select(['id', 'firstname', 'surname', 'username', 'access_level', 'email', 'active', 'assembly_id'])
            ->with('assembly:assembly_id,assembly_name');

        // Search filter
        if ($search = $request->query('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('firstname', 'like', "%{$search}%")
                  ->orWhere('surname', 'like', "%{$search}%")
                  ->orWhere('username', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Active filter
        if ($request->has('active')) {
            $query->where('active', filter_var($request->query('active'), FILTER_VALIDATE_BOOLEAN));
        }

        // Sorting
        $sortField = $request->query('sort', 'id');
        $sortOrder = $request->query('order', 'asc');
        $allowedSorts = ['id', 'firstname', 'surname', 'username', 'access_level', 'email', 'active'];
        if (in_array($sortField, $allowedSorts)) {
            $query->orderBy($sortField, $sortOrder === 'desc' ? 'desc' : 'asc');
        }

        $perPage = min((int) $request->query('per_page', 20), 100);

        return response()->json([
            'success' => true,
            'data' => $query->paginate($perPage),
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.7 — POST /api/v1/users
    // ─────────────────────────────────────────────────────
    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');

        $validated = $request->validate([
            'firstname' => 'required|string|max:100',
            'surname' => 'required|string|max:100',
            'username' => 'required|string|max:100|unique:administrators,username',
            'password' => ['required', PasswordRule::min(8)->mixedCase()->numbers()->symbols()],
            'email' => 'required|email|max:254|unique:administrators,email',
            'access_level' => 'required|in:Admin,User',
            'assembly_id' => 'nullable|integer|exists:tb_assembly,assembly_id',
        ]);

        $user = User::create([
            'firstname' => $validated['firstname'],
            'surname' => $validated['surname'],
            'username' => $validated['username'],
            'password' => Hash::make($validated['password'], ['rounds' => 12]),
            'email' => $validated['email'],
            'access_level' => $validated['access_level'],
            'assembly_id' => $validated['assembly_id'] ?? null,
            'active' => true,
        ]);

        $this->auditLog(auth('api')->id(), 'user_created', "Created user: {$user->username}", $request, $user->id);

        return response()->json([
            'success' => true,
            'user' => $user->only(['id', 'firstname', 'surname', 'username', 'access_level', 'email', 'active', 'assembly_id']),
        ], 201);
    }

    // ─────────────────────────────────────────────────────
    // S1.8 — PUT /api/v1/users/{id}
    // ─────────────────────────────────────────────────────
    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $user = User::findOrFail($id);
        $oldValues = $user->only(['firstname', 'surname', 'username', 'email', 'access_level', 'assembly_id']);

        $rules = [
            'firstname' => 'sometimes|string|max:100',
            'surname' => 'sometimes|string|max:100',
            'username' => "sometimes|string|max:100|unique:administrators,username,{$id}",
            'email' => "sometimes|email|max:254|unique:administrators,email,{$id}",
            'access_level' => 'sometimes|in:Admin,User',
            'assembly_id' => 'nullable|integer|exists:tb_assembly,assembly_id',
        ];

        $validated = $request->validate($rules);

        // Prevent changing own access_level
        if (isset($validated['access_level']) && auth('api')->id() === $id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot change your own access level',
                'error_code' => 'SELF_DEMOTION',
            ], 400);
        }

        // Don't allow password change via this endpoint
        unset($validated['password']);

        $user->update($validated);

        $newValues = $user->only(['firstname', 'surname', 'username', 'email', 'access_level', 'assembly_id']);

        DB::table('audit_logs')->insert([
            'user_id' => auth('api')->id(),
            'user_name' => auth('api')->user()->username,
            'action' => 'update',
            'table_name' => 'administrators',
            'record_id' => $id,
            'old_values' => json_encode($oldValues),
            'new_values' => json_encode($newValues),
            'ip_address' => $request->ip(),
            'created_at' => now(),
        ]);

        return response()->json([
            'success' => true,
            'user' => $user->only(['id', 'firstname', 'surname', 'username', 'access_level', 'email', 'active', 'assembly_id']),
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.9 — PATCH /api/v1/users/{id}/disable
    // ─────────────────────────────────────────────────────
    public function disable(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        if (auth('api')->id() === $id) {
            return response()->json([
                'success' => false,
                'message' => 'Cannot disable your own account',
                'error_code' => 'SELF_DISABLE',
            ], 400);
        }

        $user = User::findOrFail($id);
        $user->update(['active' => false]);

        $this->auditLog(auth('api')->id(), 'user_disabled', "Disabled user: {$user->username}", $request, $id);

        return response()->json([
            'success' => true,
            'message' => 'User disabled',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // PATCH /api/v1/users/{id}/enable
    // ─────────────────────────────────────────────────────
    public function enable(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $user = User::findOrFail($id);
        $user->update(['active' => true]);

        $this->auditLog(auth('api')->id(), 'user_enabled', "Enabled user: {$user->username}", $request, $id);

        return response()->json([
            'success' => true,
            'message' => 'User enabled',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.10 — POST /api/v1/users/{id}/reset-password
    // ─────────────────────────────────────────────────────
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');

        $user = User::findOrFail($id);
        $tempPassword = Str::random(12) . 'A1!'; // Ensure meets complexity

        $user->update([
            'password' => Hash::make($tempPassword, ['rounds' => 12]),
        ]);

        // Send email with temporary password (if email exists)
        if ($user->email) {
            try {
                Mail::raw(
                    "Hello {$user->firstname},\n\nYour password has been reset by an administrator.\n\nTemporary Password: {$tempPassword}\n\nPlease log in and change your password immediately.\n\n— Braeside CMS",
                    function ($message) use ($user) {
                        $message->to($user->email)
                            ->subject('Password Reset — Braeside CMS');
                    }
                );
            } catch (\Exception $e) {
                // Log but don't fail the request
            }
        }

        $this->auditLog(auth('api')->id(), 'password_reset_forced', "Admin reset password for: {$user->username}", $request, $id);

        return response()->json([
            'success' => true,
            'message' => 'Password reset successfully. Temporary password sent to user email.',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // API #47 — GET /api/v1/users/{id}
    // ─────────────────────────────────────────────────────
    public function show(int $id): JsonResponse
    {
        Gate::authorize('manage-users');
        $user = User::with('assembly:assembly_id,assembly_name')->findOrFail($id);
        return response()->json([
            'success' => true,
            'user' => $user->only(['id', 'firstname', 'surname', 'username', 'access_level', 'email', 'active', 'assembly_id']),
        ]);
    }

    // ─────────────────────────────────────────────────────
    // Audit helper
    // ─────────────────────────────────────────────────────
    private function auditLog(?int $userId, string $action, string $description, ?Request $request = null, ?int $recordId = null): void
    {
        DB::table('audit_logs')->insert([
            'user_id' => $userId,
            'user_name' => $userId ? (User::find($userId)?->username) : null,
            'action' => $action,
            'table_name' => 'administrators',
            'record_id' => $recordId,
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'created_at' => now(),
        ]);
    }
}
