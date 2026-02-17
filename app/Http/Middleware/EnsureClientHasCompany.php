<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Role: Ensures that client users have a valid company association before accessing ticket-related features.
 */
class EnsureClientHasCompany
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        // Only apply to authenticated clients
        if ($user && strtolower($user->role) === 'client') {
            if (!$user->company_id) {
                abort(403, 'Client must be associated with a company to access this resource.');
            }
        }

        return $next($request);
    }
}
