<?php

namespace App\Http\Controllers\Authentication;

use App\Http\Controllers\Controller;
use App\Http\Requests\Authentication\LoginRequest;
use App\Http\Requests\Authentication\RegisterRequest;
use App\Models\Category;
use App\Models\User;
use App\Models\UserCategory;
use App\Models\UserCountry;
use App\Services\Demo\DemoAccount;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Laravel\Sanctum\PersonalAccessToken;

class AuthenticationController extends Controller
{
    public const CONFIG = 'config';
    public function config()
    {
        $firebase = [
            'apiKey' => config('firebase.api_key'),
            'authDomain' => config('firebase.auth_domain'),
            'projectId' => config('firebase.project_id'),
            'appId' => config('firebase.app_id'),
        ];

        if (collect($firebase)->contains(fn ($value) => !is_string($value) || trim($value) === '')) {
            return response()->json(['configured' => false]);
        }

        return response()->json(['configured' => true, ...$firebase]);
    }

    public const REGISTER = 'register';
    public function register(RegisterRequest $request)
    {
        [$user] = $request->validated();
        DB::transaction(function () use ($user) {
            // TODO: send email verification once outgoing mail is configured
            $user->save();
            foreach (Category::all() as $category) {
                UserCategory::create(['user_id' => $user->id, 'category_id' => $category->id, 'state' => true]);
            }
            UserCountry::create(['user_id' => $user->id, 'country_id' => null]);
        });

        return response()->json(['data' => ['access_token' => [$user->createToken('access')->plainTextToken]]]);
    }

    public const LOGIN = 'login';
    public function login(LoginRequest $request)
    {
        [$user, $valid] = $request->validated();
        if (!$user || $user->is_demo || !Hash::check($valid['password'], $user->password)) {
            return response()->json([
                'message' => 'The email or password is incorrect.',
                'errors' => ['email' => ['The email or password is incorrect.']],
            ], 422);
        }

        return response()->json(['data' => ['access_token' => [$user->createToken('access')->plainTextToken]]]);
    }

    public const DEMO = 'demo';
    public function demo(DemoAccount $demo)
    {
        $user = $demo->ensure();

        return response()->json(['data' => ['access_token' => [$user->createToken('access')->plainTextToken]]]);
    }

    public const FORGOT = 'forgot';
    public function forgot(Request $request)
    {
        $valid = $request->validate(['email' => ['required', 'string', 'email:rfc', 'max:190']]);
        $message = 'If an account exists for that email, a reset link is on its way.';

        if (!config('novum.mail_enabled')) {
            // TODO: enable broker mail once production outgoing mail is configured.
            return response()->json([
                'sent' => false,
                'message' => 'Password reset by email is not set up yet. Create a new account or try the live demo.',
            ]);
        }

        $user = User::whereRaw('LOWER(email) = ?', [strtolower($valid['email'])])->first();
        if ($user && !$user->is_demo) {
            Password::sendResetLink(['email' => $user->email]);
        }

        return response()->json(['sent' => true, 'message' => $message]);
    }

    public const RESET = 'reset';
    public function reset(Request $request)
    {
        $valid = $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'string', 'email:rfc', 'max:190'],
            'password' => ['required', 'string', 'min:10', 'max:72', 'confirmed', 'regex:/^(?=.*[A-Za-z])(?=.*\d).+$/', 'not_contains_email:email'],
            'password_confirmation' => ['required', 'string'],
        ]);
        $user = User::whereRaw('LOWER(email) = ?', [strtolower($valid['email'])])->first();
        if ($user?->is_demo) {
            return response()->json(['message' => 'This reset link is invalid or has expired.'], 422);
        }

        $status = Password::reset($valid, function (User $user, string $password) {
            $user->forceFill(['password' => Hash::make($password)])->setRememberToken(Str::random(60));
            $user->save();
            $user->tokens()->delete();
        });

        if ($status !== Password::PASSWORD_RESET) {
            return response()->json(['message' => 'This reset link is invalid or has expired.'], 422);
        }

        return response()->json(['message' => 'Password updated. You can now sign in.']);
    }

    public const LOGOUT = 'logout';
    public function logout(Request $request)
    {
        $token = $request->bearerToken() ? PersonalAccessToken::findToken($request->bearerToken()) : null;
        if ($token && (string) $token->tokenable_id === (string) $request->user()->getKey()) $token->delete();

        return response()->json(['data' => ['reason' => ['Signed out.']]]);
    }
}
