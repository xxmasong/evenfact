<?php

namespace App\Http\Controllers\Account;

use App\Http\Controllers\Controller;
use App\Services\Demo\Presence;
use Illuminate\Http\Request;

class PresenceController extends Controller
{
    public const BEAT = 'beat';
    public function beat(Request $request, Presence $presence)
    {
        $valid = $request->validate([
            'visitor' => ['required', 'string', 'regex:/^[a-z0-9-]{8,40}$/'],
            'page' => ['required', 'string', 'max:200'],
        ]);
        $user = $request->user();
        // Personal accounts have one owner: there is nobody else to show.
        $others = $user->is_demo ? $presence->beat((int) $user->id, $valid['visitor'], $valid['page']) : [];

        return response()->json(['data' => $others]);
    }
}
