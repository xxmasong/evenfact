<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Models\Forecast;
use App\Models\ForecastVote;
use Illuminate\Http\Request;

class VoteController extends Controller
{
    public const INDEX = 'index';
    public function index(Request $request)
    {
        $votes = ForecastVote::with('forecast')->where('user_id', $request->user()->id)
            ->orderByDesc('updated_at')->get()->filter(fn ($vote) => $vote->forecast);
        $data = $votes->map(function ($vote) {
            $settled = in_array($vote->forecast->status, ['yes', 'no'], true);
            $choice = $vote->choice ? 'yes' : 'no';
            return [
                'forecast_id' => $vote->forecast_id,
                'choice' => $choice,
                'question' => $vote->forecast->question,
                'deadline_at' => $vote->forecast->deadline_at->utc()->toIso8601String(),
                'status' => $vote->forecast->status,
                'correct' => $settled ? $choice === $vote->forecast->status : null,
                'voted_at' => $vote->updated_at->utc()->toIso8601String(),
            ];
        })->values();

        return response()->json(['data' => $data, 'summary' => [
            'total' => $data->count(),
            'open' => $data->where('status', 'open')->count(),
            'settled' => $data->whereIn('status', ['yes', 'no'])->count(),
            'correct' => $data->where('correct', true)->count(),
        ]]);
    }

    public const STORE = 'store';
    public function store(Request $request, string $forecast)
    {
        $valid = $request->validate(['choice' => ['required', 'in:yes,no']]);
        $item = Forecast::find($forecast);
        if (!$item) return response()->json(['message' => 'Forecast not found.'], 404);
        if (!$this->open($item)) return response()->json(['message' => 'This forecast is closed.'], 422);
        $vote = ForecastVote::updateOrCreate(
            ['user_id' => $request->user()->id, 'forecast_id' => $item->id],
            ['choice' => $valid['choice'] === 'yes'],
        );

        return response()->json(['data' => ['forecast_id' => $item->id, 'choice' => $vote->choice ? 'yes' : 'no']]);
    }

    public const DESTROY = 'destroy';
    public function destroy(Request $request, string $forecast)
    {
        $item = Forecast::find($forecast);
        if (!$item) return response()->json(['message' => 'Forecast not found.'], 404);
        if (!$this->open($item)) return response()->json(['message' => 'This forecast is closed.'], 422);
        ForecastVote::where(['user_id' => $request->user()->id, 'forecast_id' => $item->id])->delete();
        return response()->noContent();
    }

    private function open(Forecast $forecast): bool
    {
        return $forecast->status === 'open' && $forecast->deadline_at->isFuture();
    }
}
