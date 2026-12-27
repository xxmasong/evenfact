<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PresenceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Cache::flush();
    }

    private function demo(): User
    {
        $this->postJson('/api/auth/demo')->assertOk();

        return User::where('is_demo', true)->firstOrFail();
    }

    private function beat(User $user, string $visitor, string $page = '/')
    {
        Sanctum::actingAs($user);

        return $this->postJson('/api/account/presence', ['visitor' => $visitor, 'page' => $page])->assertOk();
    }

    public function test_demo_visitors_see_each_other_anonymously_but_not_themselves(): void
    {
        $demo = $this->demo();
        $this->beat($demo, 'visitor-aaaa')->assertExactJson(['data' => []]);
        $others = $this->beat($demo, 'visitor-bbbb', '/saved')->json('data');
        $this->assertCount(1, $others);
        $this->assertStringStartsWith('Anonymous ', $others[0]['name']);
        $this->assertSame(['id', 'name', 'initial', 'color', 'page'], array_keys($others[0]));
        $seen = $this->beat($demo, 'visitor-aaaa', '/private words typed by someone')->json('data');
        $this->assertSame('Saved', $seen[0]['page']);
        $this->assertSame('Evenfact', $this->beat($demo, 'visitor-bbbb')->json('data.0.page'));
    }

    public function test_visitors_expire(): void
    {
        $demo = $this->demo();
        $this->beat($demo, 'visitor-aaaa');
        $this->travel(46)->seconds();
        $this->beat($demo, 'visitor-bbbb')->assertExactJson(['data' => []]);
    }

    public function test_personal_accounts_show_nothing_and_leak_nothing(): void
    {
        $demo = $this->demo();
        $this->beat($demo, 'visitor-aaaa');
        $reader = User::factory()->create();
        $this->beat($reader, 'visitor-bbbb')->assertExactJson(['data' => []]);
        $this->beat($reader, 'visitor-cccc')->assertExactJson(['data' => []]);
        $this->beat($demo, 'visitor-dddd')->assertJsonCount(1, 'data');
    }

    public function test_it_needs_a_signed_in_account(): void
    {
        $this->postJson('/api/account/presence', ['visitor' => 'visitor-aaaa', 'page' => '/'])->assertStatus(401);
    }
}
