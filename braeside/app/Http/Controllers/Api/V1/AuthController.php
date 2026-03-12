<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules\Password as PasswordRule;

class AuthController extends Controller
{
    // ─────────────────────────────────────────────────────
    // S1.1 — POST /api/v1/auth/login
    // ─────────────────────────────────────────────────────
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $username = $request->input('username');
        $rateLimitKey = 'login:' . $username;

        // Lockout check: 5 attempts per 15 minutes
        if (RateLimiter::tooManyAttempts($rateLimitKey, 5)) {
            $seconds = RateLimiter::availableIn($rateLimitKey);
            $minutes = ceil($seconds / 60);

            $this->auditLog(null, 'failed_login', "Locked out: {$username}", $request);

            return response()->json([
                'success' => false,
                'message' => "Account locked. Try again in {$minutes} minute(s).",
                'error_code' => 'ACCOUNT_LOCKED',
            ], 423);
        }

        // Find user by username
        $user = User::where('username', $username)->first();

        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            RateLimiter::hit($rateLimitKey, 900);
            $this->auditLog(null, 'failed_login', "Invalid credentials for: {$username}", $request);

            return response()->json([
                'success' => false,
                'message' => 'Invalid credentials',
                'error_code' => 'AUTH_FAILED',
            ], 401);
        }

        // Check if account is disabled
        if (!$user->active) {
            $this->auditLog($user->id, 'failed_login', "Disabled account: {$username}", $request);

            return response()->json([
                'success' => false,
                'message' => 'Account disabled',
                'error_code' => 'ACCOUNT_DISABLED',
            ], 403);
        }

        // Clear rate limiter on success
        RateLimiter::clear($rateLimitKey);

        // Create Sanctum token
        $token = $user->createToken('auth-token', ['*'], now()->addHours(8));

        $this->auditLog($user->id, 'login', "Login: {$username}", $request);

        return response()->json([
            'success' => true,
            'token' => $token->plainTextToken,
            'user' => [
                'id' => $user->id,
                'firstname' => $user->firstname,
                'surname' => $user->surname,
                'username' => $user->username,
                'access_level' => $user->access_level,
                'assembly_id' => $user->assembly_id,
            ],
            'expires_at' => now()->addHours(8)->toISOString(),
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.2 — POST /api/v1/auth/logout
    // ─────────────────────────────────────────────────────
    public function logout(Request $request): JsonResponse
    {
        $user = $request->user();
        $this->auditLog($user->id, 'logout', "Logout: {$user->username}", $request);

        // Revoke current token
        $user->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Logged out',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.2 — POST /api/v1/auth/refresh
    // ─────────────────────────────────────────────────────
    public function refresh(Request $request): JsonResponse
    {
        $user = $request->user();

        // Revoke current token and create a new one
        $user->currentAccessToken()->delete();
        $token = $user->createToken('auth-token', ['*'], now()->addHours(8));

        return response()->json([
            'success' => true,
            'token' => $token->plainTextToken,
            'expires_at' => now()->addHours(8)->toISOString(),
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.3 — PUT /api/v1/auth/change-password
    // ─────────────────────────────────────────────────────
    public function changePassword(Request $request): JsonResponse
    {
        $request->validate([
            'current_password' => 'required|string',
            'new_password' => [
                'required', 'confirmed',
                PasswordRule::min(8)->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Current password is incorrect',
                'error_code' => 'INVALID_PASSWORD',
            ], 401);
        }

        $user->password = Hash::make($request->new_password, ['rounds' => 12]);
        $user->save();

        $this->auditLog($user->id, 'update', "Password changed: {$user->username}", $request);

        return response()->json([
            'success' => true,
            'message' => 'Password changed successfully',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.4 — POST /api/v1/auth/forgot-password
    // ─────────────────────────────────────────────────────
    public function forgotPassword(Request $request): JsonResponse
    {
        $request->validate(['email' => 'required|email']);

        // Wrap in try/catch — Password::sendResetLink() internally resolves
        // route('password.reset') which may not exist in API-only apps.
        // Always return 200 regardless of outcome (OWASP: no info leakage).
        try {
            Password::sendResetLink($request->only('email'));
        } catch (\Throwable $e) {
            // Log for debugging but don't expose to the client
            \Log::warning('Password reset link generation failed', [
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'If a matching account was found, a password reset link has been sent.',
        ]);
    }

    // ─────────────────────────────────────────────────────
    // S1.4 — POST /api/v1/auth/reset-password
    // ─────────────────────────────────────────────────────
    public function resetPassword(Request $request): JsonResponse
    {
        $request->validate([
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => [
                'required', 'confirmed',
                PasswordRule::min(8)->mixedCase()->numbers()->symbols(),
            ],
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->password = Hash::make($password, ['rounds' => 12]);
                $user->save();
            }
        );

        if ($status === Password::PASSWORD_RESET) {
            return response()->json(['success' => true, 'message' => 'Password has been reset.']);
        }

        return response()->json([
            'success' => false,
            'message' => __($status),
            'error_code' => 'RESET_FAILED',
        ], 422);
    }

    // ─────────────────────────────────────────────────────
    // S1.5 — GET /api/v1/auth/me
    // ─────────────────────────────────────────────────────
    public function me(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'success' => true,
            'user' => [
                'id' => $user->id,
                'firstname' => $user->firstname,
                'surname' => $user->surname,
                'username' => $user->username,
                'email' => $user->email,
                'access_level' => $user->access_level,
                'assembly_id' => $user->assembly_id,
                'assembly_name' => $user->assembly?->assembly_name,
            ],
        ]);
    }

    // ─────────────────────────────────────────────────────
    // Audit logging helper
    // ─────────────────────────────────────────────────────
    private function auditLog(?int $userId, string $action, string $description, ?Request $request = null): void
    {
        DB::table('audit_logs')->insert([
            'user_id' => $userId,
            'user_name' => $userId ? (User::find($userId)?->username) : null,
            'action' => $action,
            'table_name' => 'administrators',
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'created_at' => now(),
        ]);
    }
}
