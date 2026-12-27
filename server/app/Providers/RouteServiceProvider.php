<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Foundation\Support\Providers\RouteServiceProvider as ServiceProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;

class RouteServiceProvider extends ServiceProvider
{
    /**
     * The path to your application's "home" route.
     *
     * Typically, users are redirected here after authentication.
     *
     * @var string
     */
    public const HOME = '/home';

    /**
     * Define your route model bindings, pattern filters, and other route configuration.
     */
    public function boot(): void
    {
        RateLimiter::for('api', function (Request $request) {
            $user = $request->user();
            // Everyone on the shared demo account gets their own allowance.
            return Limit::perMinute(60)->by($user && !$user->is_demo ? $user->id : $request->ip());
        });

        $limited = function (int $attempts, int $minutes, string $message) {
            return fn (Request $request) => Limit::perMinutes($minutes, $attempts)
                ->by($request->ip())
                ->response(fn () => response()->json(['message' => $message], 429));
        };
        RateLimiter::for('signup', $limited(10, 60, 'Too many sign-up attempts. Try again in an hour.'));
        RateLimiter::for('signin', $limited(10, 15, 'Too many sign-in attempts. Try again in 15 minutes.'));
        RateLimiter::for('demo', $limited(20, 15, 'Too many demo sign-ins. Try again in 15 minutes.'));
        RateLimiter::for('password-reset', $limited(5, 15, 'Too many reset attempts. Try again in 15 minutes.'));
        RateLimiter::for('demo-status', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));

        RateLimiter::for('presence', fn (Request $request) => Limit::perMinute(120)->by($request->ip()));

        $this->routes(function () {
            Route::middleware('api')
                ->prefix('api')
                ->group(base_path('routes/api.php'));

            Route::middleware('web')
                ->group(base_path('routes/web.php'));
        });
    }
}
