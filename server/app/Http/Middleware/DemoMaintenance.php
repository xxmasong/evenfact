<?php

namespace App\Http\Middleware;

use App\Services\Demo\DemoMaintenance as Window;
use Closure;
use Illuminate\Http\Request;

class DemoMaintenance
{
    public function handle(Request $request, Closure $next)
    {
        if (!in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true) && Window::state()['maintenance']) {
            return response()->json(['message' => 'Maintenance in progress. Demo data is being reset. Back in about 5 minutes.'], 503);
        }

        return $next($request);
    }
}
