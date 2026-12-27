<?php

namespace App\Services\Demo;

use Illuminate\Support\Facades\Cache;

/**
 * Who else is looking at the same shared account right now. Visitors are
 * anonymous: the name and colour come from a random id, and the page is one of a
 * fixed set of labels, so nothing a visitor types is ever shown to another.
 */
class Presence
{
    public const TTL = 45;
    private const LIMIT = 50;
    private const ANIMALS = [
        'Otter', 'Panda', 'Falcon', 'Badger', 'Dolphin', 'Heron', 'Lynx', 'Koala', 'Walrus', 'Gecko',
        'Bison', 'Raven', 'Manatee', 'Ibex', 'Jaguar', 'Narwhal', 'Pelican', 'Quokka', 'Seal', 'Tapir',
        'Wombat', 'Yak', 'Zebra', 'Mongoose',
    ];
    private const COLORS = ['#b3261e', '#8b5000', '#386a20', '#00677f', '#2f55c4', '#6750a4', '#9c4176', '#5d5f5f'];
    private const PAGES = [
        'saved' => 'Saved', 'account' => 'Account', 'record' => 'Track record', 'forecast' => 'a forecast',
        'story' => 'a story', 'search' => 'Search', 'board' => 'Research board', 'data' => 'Data', 'ask' => 'Ask',
    ];

    /** Records this visitor and returns everyone else seen recently on the account. */
    public function beat(int $account, string $visitor, string $path): array
    {
        $key = 'presence_' . $account;

        $all = Cache::lock($key . '_lock', 5)->block(2, function () use ($key, $visitor, $path) {
            $now = now()->getTimestamp();
            $all = array_filter(Cache::get($key, []), fn ($entry) => $entry['seen'] > $now - self::TTL);
            if (isset($all[$visitor]) || count($all) < self::LIMIT) {
                $all[$visitor] = ['page' => $this->label($path), 'seen' => $now];
            }
            Cache::put($key, $all, self::TTL);

            return $all;
        });

        unset($all[$visitor]);

        return collect($all)->map(fn ($entry, $id) => $this->person((string) $id, $entry['page']))->values()->all();
    }

    private function person(string $visitor, string $page): array
    {
        $hash = hash('sha256', $visitor);
        $animal = self::ANIMALS[hexdec(substr($hash, 0, 6)) % count(self::ANIMALS)];

        return [
            'id' => substr($hash, 0, 12),
            'name' => 'Anonymous ' . $animal,
            'initial' => $animal[0],
            'color' => self::COLORS[hexdec(substr($hash, 6, 6)) % count(self::COLORS)],
            'page' => $page,
        ];
    }

    private function label(string $path): string
    {
        $first = explode('/', trim(strtok($path, '?') ?: '', '/'))[0];

        return $first === '' ? 'Top stories' : (self::PAGES[$first] ?? 'Evenfact');
    }
}
