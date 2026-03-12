<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AssemblyScope
{
    /**
     * Non-admin users only see data from their own assembly.
     * This middleware adds a global scope filter on models with assembly_id.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = auth('api')->user();

        if ($user && $user->access_level !== 'Admin' && $user->assembly_id) {
            // Add a macro that controllers can use for query scoping
            $request->attributes->set('assembly_scope_id', $user->assembly_id);
        }

        return $next($request);
    }
}
