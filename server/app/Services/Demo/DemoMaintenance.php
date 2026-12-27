<?php

namespace App\Services\Demo;

use Carbon\CarbonInterface;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;

class DemoMaintenance
{
    public const KEY = 'evenfact_demo_maintenance';

    public static function state(): array
    {
        $flag = Cache::get(self::KEY);
        if (!is_array($flag) || empty($flag['until'])) {
            return ['maintenance' => false, 'started_at' => null, 'until' => null];
        }
        $until = Carbon::parse($flag['until']);
        $active = (bool) ($flag['running'] ?? false) || now()->lt($until);

        return [
            'maintenance' => $active,
            'started_at' => $active && !empty($flag['started_at']) ? Carbon::parse($flag['started_at'])->utc()->toIso8601String() : null,
            'until' => $active ? $until->utc()->toIso8601String() : null,
        ];
    }

    public static function start(CarbonInterface $until): void
    {
        Cache::put(self::KEY, [
            'started_at' => now()->utc()->toIso8601String(),
            'until' => $until->utc()->toIso8601String(),
            'running' => true,
        ], now()->addHour());
    }

    public static function finish(CarbonInterface $until): void
    {
        if (now()->gte($until)) {
            Cache::forget(self::KEY);
            return;
        }
        $flag = Cache::get(self::KEY, []);
        Cache::put(self::KEY, [
            'started_at' => $flag['started_at'] ?? now()->utc()->toIso8601String(),
            'until' => $until->utc()->toIso8601String(),
            'running' => false,
        ], $until);
    }
}
