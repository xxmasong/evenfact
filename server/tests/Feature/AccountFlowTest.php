<?php

namespace Tests\Feature;

use App\Models\Forecast;
use App\Models\ForecastVote;
use App\Models\User;
use App\Models\UserFollow;
use App\Services\Demo\DemoAccount;
use App\Services\Demo\DemoMaintenance;
use Database\Seeders\ModelsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AccountFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(ModelsSeeder::class);
    }

    public function test_register_validates_password_and_email_case(): void
    {
        $this->postJson('/api/auth/register', ['name' => 'Reader', 'email' => ' Reader@Example.com ', 'password' => 'StrongPass1!', 'password_confirmation' => 'StrongPass1!'])
            ->assertOk()->assertJsonStructure(['data' => ['access_token']]);
        $this->assertDatabaseHas('users', ['email' => 'reader@example.com', 'name' => 'Reader']);

        $this->postJson('/api/auth/register', ['name' => 'Reader', 'email' => 'READER@example.com', 'password' => 'StrongPass1!', 'password_confirmation' => 'StrongPass1!'])
            ->assertStatus(422);
        $this->postJson('/api/auth/register', ['name' => 'New', 'email' => 'new@example.com', 'password' => 'weakpass', 'password_confirmation' => 'weakpass'])
            ->assertStatus(422);
    }

    public function test_login_and_logout_revoke_only_the_current_token(): void
    {
        $user = User::create(['name' => 'Reader', 'email' => 'reader@example.com', 'password' => bcrypt('StrongPass1!')]);
        $this->postJson('/api/auth/login', ['email' => 'READER@example.com', 'password' => 'StrongPass1!'])->assertOk();
        $first = $user->createToken('first')->plainTextToken;
        $user->createToken('second');

        $this->withToken($first)->postJson('/api/auth/logout')->assertOk();
        // The sign-in token and the second one stay; only the current one is revoked.
        $this->assertCount(2, $user->fresh()->tokens);
        $this->assertDatabaseMissing('personal_access_tokens', ['name' => 'first']);
    }

    public function test_demo_sign_in_restrictions_and_sync(): void
    {
        $demo = app(DemoAccount::class)->reset();
        $this->postJson('/api/auth/demo')->assertOk();
        $this->postJson('/api/auth/login', ['email' => DemoAccount::EMAIL, 'password' => 'anything'])->assertStatus(422);
        Sanctum::actingAs($demo);
        $this->patchJson('/api/account/updateUser', ['name' => 'Changed'])->assertForbidden();

        $before = UserFollow::where('user_id', $demo->id)->count();
        $this->postJson('/api/account/reader/sync', [
            'follows' => [['kind' => 'keyword', 'value' => 'untrusted']],
            'saved' => [['id' => 'missing', 'story' => ['id' => 'missing', 'title' => 'Client copy', 'articles' => []]]],
        ])->assertOk();
        $this->assertSame($before, UserFollow::where('user_id', $demo->id)->count());
        $this->postJson('/api/account/saved', ['id' => 'missing', 'story' => ['id' => 'missing', 'title' => 'Client copy', 'articles' => []]])
            ->assertNotFound();
    }

    public function test_a_reader_can_copy_and_delete_the_account(): void
    {
        $user = User::create(['name' => 'Reader', 'email' => 'reader@example.com', 'password' => bcrypt('StrongPass1!')]);
        UserFollow::create(['user_id' => $user->id, 'kind' => 'keyword', 'value' => 'rain']);
        $token = $user->createToken('one')->plainTextToken;

        $this->withToken($token)->getJson('/api/account/data')->assertOk()
            ->assertJsonPath('account.email', 'reader@example.com')->assertJsonPath('follows.0.value', 'rain')
            ->assertJsonMissingPath('account.password');
        $this->withToken($token)->deleteJson('/api/account')->assertStatus(422);
        $this->withToken($token)->deleteJson('/api/account', ['confirm' => 'DELETE'])->assertOk();
        $this->assertDatabaseMissing('users', ['email' => 'reader@example.com']);
        $this->assertDatabaseCount('user_follows', 0);
        $this->assertDatabaseCount('personal_access_tokens', 0);

        Sanctum::actingAs(app(DemoAccount::class)->reset());
        $this->deleteJson('/api/account', ['confirm' => 'DELETE'])->assertForbidden();
    }

    public function test_demo_reset_restores_data(): void
    {
        $demo = app(DemoAccount::class)->reset();
        $demo->forceFill(['name' => 'Changed'])->save();
        UserFollow::where('user_id', $demo->id)->delete();

        $this->artisan('evenfact:demo-reset')->assertSuccessful();
        $this->assertSame('Demo Reader', $demo->fresh()->name);
        $this->assertSame(6, UserFollow::where('user_id', $demo->id)->count());
        $this->assertDatabaseCount('user_saved_stories', 6);
    }

    public function test_vote_create_update_closed_and_summary(): void
    {
        $user = User::create(['name' => 'Reader', 'email' => 'vote@example.com', 'password' => bcrypt('StrongPass1!')]);
        $open = Forecast::create($this->forecast(['deadline_at' => now()->addDay(), 'status' => 'open']));
        $closed = Forecast::create($this->forecast(['deadline_at' => now()->subDay(), 'status' => 'yes']));
        Sanctum::actingAs($user);

        $this->putJson("/api/account/votes/{$open->id}", ['choice' => 'yes'])->assertOk();
        $this->putJson("/api/account/votes/{$open->id}", ['choice' => 'no'])->assertOk()->assertJsonPath('data.choice', 'no');
        $this->putJson("/api/account/votes/{$closed->id}", ['choice' => 'yes'])->assertStatus(422);
        ForecastVote::create(['user_id' => $user->id, 'forecast_id' => $closed->id, 'choice' => true]);
        $this->getJson('/api/account/votes')->assertOk()
            ->assertJsonPath('summary.total', 2)->assertJsonPath('summary.settled', 1)->assertJsonPath('summary.correct', 1);
    }

    public function test_signup_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/auth/register', ['name' => 'Bad', 'email' => "bad{$i}@example.com", 'password' => 'weak', 'password_confirmation' => 'weak']);
        }
        $this->postJson('/api/auth/register', ['name' => 'Last', 'email' => 'last@example.com', 'password' => 'weak', 'password_confirmation' => 'weak'])
            ->assertStatus(429)->assertJsonStructure(['message']);
    }

    public function test_demo_maintenance_window_lifecycle_and_status(): void
    {
        $this->travelTo('2026-12-27 00:00:00');
        $until = now()->addMinutes(5);
        DemoMaintenance::start($until);
        $this->getJson('/api/demo-status')->assertOk()->assertJson(['maintenance' => true])->assertJsonStructure(['started_at', 'until']);
        $this->getJson('/api/auth/config')->assertOk();
        $this->postJson('/api/auth/register', [])->assertStatus(503)
            ->assertJson(['message' => 'Maintenance in progress. Demo data is being reset. Back in about 5 minutes.']);
        $this->postJson('/api/auth/demo')->assertStatus(503);
        DemoMaintenance::finish($until);
        $this->travelTo('2026-12-27 00:06:00');
        $this->getJson('/api/demo-status')->assertJson(['maintenance' => false, 'started_at' => null, 'until' => null]);
        $this->postJson('/api/auth/demo')->assertOk();
        Cache::forget(DemoMaintenance::KEY);
    }

    public function test_auth_config_and_disabled_reset_mail(): void
    {
        $this->getJson('/api/auth/config')->assertOk()->assertExactJson(['configured' => false]);
        $this->postJson('/api/auth/forgot', ['email' => 'reader@example.com'])->assertOk()->assertExactJson([
            'sent' => false,
            'message' => 'Password reset by email is not set up yet. You can create a new account instead.',
        ]);
    }

    private function forecast(array $overrides): array
    {
        return array_merge([
            'area' => 'events', 'question' => 'Will the fictional event happen?', 'rule' => 'Settles from published reports.',
            'deadline_at' => now()->addDay(), 'probability' => .5, 'status' => 'open',
        ], $overrides);
    }
}
