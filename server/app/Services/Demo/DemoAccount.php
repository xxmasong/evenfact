<?php

namespace App\Services\Demo;

use App\Models\BoardMember;
use App\Models\Category;
use App\Models\Forecast;
use App\Models\ForecastVote;
use App\Models\User;
use App\Models\UserCategory;
use App\Models\UserCountry;
use App\Models\UserFollow;
use App\Models\UserSavedStory;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DemoAccount
{
    public const EMAIL = 'demo@evenfact.invalid';

    public function ensure(): User
    {
        $user = User::where('is_demo', true)->first();
        if ($user) return $user;

        $user = new User([
            'name' => 'Demo Reader',
            'email' => self::EMAIL,
            'password' => Hash::make(Str::random(40)),
        ]);
        $user->forceFill(['is_demo' => true])->save();

        return $user;
    }

    public function reset(): User
    {
        return DB::transaction(function () {
            $user = $this->ensure();
            $user->forceFill([
                'name' => 'Demo Reader',
                'email' => self::EMAIL,
                'password' => Hash::make(Str::random(40)),
                'is_demo' => true,
            ])->save();

            $user->tokens()->delete();
            UserFollow::where('user_id', $user->id)->delete();
            UserSavedStory::where('user_id', $user->id)->delete();
            ForecastVote::where('user_id', $user->id)->delete();
            BoardMember::where('user_id', $user->id)->delete();
            UserCategory::where('user_id', $user->id)->delete();
            UserCountry::where('user_id', $user->id)->delete();

            foreach (Category::all() as $category) {
                UserCategory::create(['user_id' => $user->id, 'category_id' => $category->id, 'state' => true]);
            }
            UserCountry::create(['user_id' => $user->id, 'country_id' => null]);

            foreach ([
                ['category', 'technology'], ['category', 'science'], ['category', 'business'],
                ['keyword', 'solar power'], ['keyword', 'ferry service'], ['keyword', 'interest rates'],
            ] as [$kind, $value]) {
                UserFollow::create(['user_id' => $user->id, 'kind' => $kind, 'value' => $value]);
            }

            foreach ($this->stories() as $index => $story) {
                UserSavedStory::create([
                    'user_id' => $user->id,
                    'story_id' => $story['id'],
                    'snapshot' => $story,
                    'saved_at' => now()->subDays($index * 2),
                ]);
            }

            $forecasts = Forecast::where(function ($query) {
                $query->where('status', 'open')->where('deadline_at', '>', now());
            })->limit(8)->get()->concat(
                Forecast::whereIn('status', ['yes', 'no'])->limit(6)->get()
            )->unique('id')->values();
            foreach ($forecasts as $index => $forecast) {
                ForecastVote::create(['user_id' => $user->id, 'forecast_id' => $forecast->id, 'choice' => $index % 2 === 0]);
            }

            return $user->fresh();
        });
    }

    private function stories(): array
    {
        $items = [
            ['Harbor solar canopy begins powering Port Alder ferries', 'technology', 'The Harbor Ledger'],
            ['Larkspur researchers map a quieter route for night trains', 'science', 'Larkspur Journal'],
            ['North Quay shops test reusable delivery crates', 'business', 'North Quay Bulletin'],
            ['Bellweather Bay restores its century-old tide garden', 'science', 'Bay Chronicle'],
            ['Cedar Junction opens an evening market for local makers', 'business', 'Cedar Dispatch'],
            ['Stonebridge library lends tools alongside books', 'technology', 'Stonebridge Record'],
        ];

        return array_map(function ($item, $index) {
            [$title, $category, $outlet] = $item;
            $id = 'demo-' . ($index + 1);
            $articles = [];
            foreach ([$outlet, 'The Morning Compass', 'Civic Wire'] as $sourceIndex => $source) {
                if ($sourceIndex === 2 && $index % 2) continue;
                $articles[] = [
                    'id' => $id . '-a' . ($sourceIndex + 1),
                    'title' => $title,
                    'link' => 'https://example.com/' . $id . '/' . ($sourceIndex + 1),
                    'outlet' => $source,
                    'outletUrl' => 'https://example.com',
                    'publishedAt' => now()->subDays($index + 1)->subHours($sourceIndex)->utc()->toIso8601ZuluString(),
                    'description' => 'A fictional report prepared for the Evenfact demo account.',
                    'image' => null,
                ];
            }
            return [
                'id' => $id, 'title' => $title, 'category' => $category, 'image' => null,
                'updatedAt' => now()->subDays($index + 1)->utc()->toIso8601ZuluString(),
                'articles' => $articles, 'brief' => null, 'agreement' => null,
                'framing' => [], 'timeline' => [],
            ];
        }, $items, array_keys($items));
    }
}
