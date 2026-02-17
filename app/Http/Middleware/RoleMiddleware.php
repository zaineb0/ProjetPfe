<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

/**
 * Role: Enforces role-based access control (RBAC) to ensure users only access authorized routes.
 */
class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, ...$roles): Response
    {
        if (!auth()->check()) {
            Log::info('RoleMiddleware: User not logged in. Redirecting to login.');
            return redirect('login');
        }

        $user = auth()->user();
        $url = $request->fullUrl();
        $referer = $request->header('referer', 'N/A');

        Log::info('RoleMiddleware: Access Check', [
            'user' => $user->email,
            'role' => $user->role,
            'required_roles' => $roles,
            'url' => $url,
            'referer' => $referer,
            'ip' => $request->ip()
        ]);

        if (in_array($user->role, $roles)) {
            return $next($request);
        }

        Log::warning('RoleMiddleware: Unauthorized Access Attempt', [
            'user' => $user->email,
            'role' => $user->role,
            'target_url' => $url,
            'referer' => $referer
        ]);

        abort(403, 'Unauthorized action.');
    }
}
