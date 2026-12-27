<?php

namespace App\Http\Controllers\Common;

use App\Http\Controllers\Controller;
use App\Services\Demo\DemoMaintenance;

class DemoStatusController extends Controller
{
    public const STATUS = 'status';

    public function status()
    {
        return response()->json(DemoMaintenance::state())->header('Cache-Control', 'no-store');
    }
}
