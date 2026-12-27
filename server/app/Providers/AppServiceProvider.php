<?php

namespace App\Providers;

use App\Http\Messages;
use App\Http\Models;
use App\Http\Routes;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Auth\Authenticatable;
use Illuminate\Support\Facades\URL;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Config;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    use Authenticatable;

    /**
     * Register any application services.
     *
     * @return void
     */
    public function register()
    {
        if ($this->app->environment('local')) {
            $this->app->register(\Laravel\Telescope\TelescopeServiceProvider::class);
            $this->app->register(TelescopeServiceProvider::class);
        }
        $this->app->singleton(Models::class, function () {
            return new Models();
        });
        $this->app->singleton(Routes::class, function () {
            return new Routes();
        });
        $this->app->singleton(Messages::class, function () {
            return new Messages();
        });
    }

    /**
     * Bootstrap any application services.
     *
     * @return void
     */
    public function boot()
    {
        Validator::extend('not_contains_email', function ($attribute, $value, $parameters, $validator) {
            $field = $parameters[0] ?? 'email';
            $email = $validator->getData()[$field] ?? request()->user()?->email ?? '';
            return $email === '' || stripos((string) $value, (string) $email) === false;
        });
        ResetPassword::createUrlUsing(fn ($user, string $token) =>
            rtrim(config('app.url'), '/') . '/reset-password?token=' . urlencode($token) . '&email=' . urlencode($user->getEmailForPasswordReset())
        );
        app(Models::class);
        app(Routes::class);
        app(Messages::class);
    }
}
