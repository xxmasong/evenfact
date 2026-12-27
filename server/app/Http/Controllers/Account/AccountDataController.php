<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\BoardEvent;
use App\Models\BoardFact;
use App\Models\BoardItem;
use App\Models\BoardMember;
use App\Models\BoardNote;
use App\Models\ForecastVote;
use App\Models\UserCategory;
use App\Models\UserCountry;
use App\Models\UserFollow;
use App\Models\UserSavedStory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/** A reader's rights over their own data: take a copy, or delete the account. */
class AccountDataController extends Controller
{
    public function download(Request $request)
    {
        $user = $request->user();
        $mine = fn (string $model, string $column = 'user_id') => $model::query()->where($column, $user->id)->get()->toArray();
        $data = [
            'exported_at' => now()->toIso8601String(),
            'account' => ['name' => $user->name, 'email' => $user->email, 'created_at' => (string) $user->created_at],
            'country' => $mine(UserCountry::class),
            'categories' => $mine(UserCategory::class),
            'follows' => $mine(UserFollow::class),
            'saved_stories' => $mine(UserSavedStory::class),
            'forecast_votes' => $mine(ForecastVote::class),
            'board_memberships' => $mine(BoardMember::class),
            'board_notes' => $mine(BoardNote::class),
            'board_items' => $mine(BoardItem::class, 'created_by'),
            'board_facts' => $mine(BoardFact::class, 'created_by'),
        ];

        return response()->json($data, 200, ['Content-Disposition' => 'attachment; filename="evenfact-my-data.json"'], JSON_PRETTY_PRINT);
    }

    public function destroy(Request $request)
    {
        $user = $request->user();
        if ($user->is_demo) {
            return response()->json(['message' => "The demo account can't be deleted."], 403);
        }
        $request->validate(['confirm' => ['required', 'in:DELETE']]);

        DB::transaction(function () use ($user) {
            foreach ([UserCountry::class, UserCategory::class, UserFollow::class, UserSavedStory::class,
                ForecastVote::class, BoardMember::class, BoardNote::class] as $model) {
                $model::query()->where('user_id', $user->id)->delete();
            }
            // shared board entries stay, without the person's id
            BoardItem::query()->where('created_by', $user->id)->update(['created_by' => null]);
            BoardFact::query()->where('created_by', $user->id)->update(['created_by' => null]);
            BoardEvent::query()->where('actor_id', $user->id)->update(['actor_id' => null]);
            DB::table('password_reset_tokens')->where('email', $user->email)->delete();
            $user->tokens()->delete();
            $user->delete();
        });

        return response()->json(['message' => 'Your account is deleted.']);
    }
}
