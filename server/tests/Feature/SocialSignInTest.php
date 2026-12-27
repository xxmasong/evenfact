<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Auth\FirebaseToken;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SocialSignInTest extends TestCase
{
    use RefreshDatabase;

    private $key;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
        $this->key = openssl_pkey_new(['private_key_bits' => 2048]);
        $csr = openssl_csr_new(['commonName' => 'test'], $this->key);
        openssl_x509_export(openssl_csr_sign($csr, null, $this->key, 1), $cert);
        Http::fake([FirebaseToken::CERTS_URL => Http::response(['k1' => $cert], 200, ['Cache-Control' => 'max-age=600'])]);
        config(['firebase.api_key' => 'a', 'firebase.auth_domain' => 'd', 'firebase.project_id' => 'proj', 'firebase.app_id' => 'i']);
    }

    private function token(array $claims = []): string
    {
        $part = fn ($value) => rtrim(strtr(base64_encode(is_string($value) ? $value : json_encode($value)), '+/', '-_'), '=');
        $body = $part(['alg' => 'RS256', 'kid' => 'k1']) . '.' . $part(array_merge([
            'aud' => 'proj', 'iss' => 'https://securetoken.google.com/proj', 'sub' => 'uid-1',
            'iat' => time(), 'exp' => time() + 3600, 'email' => 'ada@example.com', 'email_verified' => true,
            'name' => 'Ada Example', 'firebase' => ['sign_in_provider' => 'google.com'],
        ], $claims));
        openssl_sign($body, $signature, $this->key, OPENSSL_ALGO_SHA256);

        return $body . '.' . $part($signature);
    }

    private function signIn(string $token)
    {
        return $this->postJson('/api/auth/firebase', ['id_token' => $token]);
    }

    public function test_it_is_coming_soon_without_keys(): void
    {
        config(['firebase.project_id' => '']);
        $this->signIn($this->token())->assertStatus(503);
    }

    public function test_it_creates_one_account_and_signs_in_again(): void
    {
        $this->signIn($this->token())->assertOk()->assertJsonStructure(['data' => ['access_token']]);
        $this->signIn($this->token())->assertOk();
        $this->assertSame(1, User::where('email', 'ada@example.com')->count());
    }

    public function test_it_refuses_bad_tokens(): void
    {
        $this->signIn($this->token(['aud' => 'other']))->assertStatus(401);
        $this->signIn($this->token(['exp' => time() - 3600]))->assertStatus(401);
        $this->signIn($this->token(['firebase' => ['sign_in_provider' => 'password']]))->assertStatus(401);
        $token = $this->token();
        $this->signIn(substr($token, 0, -8) . 'AAAAAAAA')->assertStatus(401);
        $this->assertSame(0, User::where('email', 'ada@example.com')->count());
    }

    public function test_an_existing_account_is_taken_over_only_by_a_verified_email(): void
    {
        $user = User::factory()->create(['email' => 'ada@example.com']);
        $user->createToken('access');
        $this->signIn($this->token(['email_verified' => false]))->assertStatus(409);
        $this->signIn($this->token())->assertOk();
        $this->assertSame(1, $user->tokens()->count());
        $this->assertSame('uid-1', $user->fresh()->firebase_uid);
    }

    public function test_the_demo_account_cannot_be_claimed(): void
    {
        $this->postJson('/api/auth/demo')->assertOk();
        $demo = User::where('is_demo', true)->firstOrFail();
        $this->app['auth']->forgetGuards();
        $this->signIn($this->token(['email' => $demo->email]))->assertStatus(409);
        $this->assertNull($demo->fresh()->firebase_uid);
    }
}
