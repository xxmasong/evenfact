<?php

use App\Http\Controllers\Account\AccountDataController;
use App\Http\Routes;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Routes::registerAPIRoutes();

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/account/data', [AccountDataController::class, 'download']);
    Route::delete('/account', [AccountDataController::class, 'destroy']);
});
