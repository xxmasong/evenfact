<?php

namespace App\Services\News;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/*
|--------------------------------------------------------------------------
| Ask Client
|--------------------------------------------------------------------------
|
| Sends a question and its retrieved articles to the evenfact-ask Worker
| (EVENFACT_ASK_URL) with the bearer secret (EVENFACT_ASK_SECRET). Returns the
| decoded JSON, or null on any failure. Contract: docs/ASK-API.md.
|
*/

class AskClient
{
    public const VERSION = 1;

    public function enabled()
    {
        return !empty(config('evenfact_ask.url')) && !empty(config('evenfact_ask.secret'));
    }

    /**
     * @param  string  $question
     * @param  array  $articles  each ['id', 'outlet', 'title', 'description', 'publishedAt']
     * @return array|null
     */
    public function ask(string $question, array $articles)
    {
        if (!$this->enabled()) {
            return null;
        }

        try {
            $response = Http::withToken(config('evenfact_ask.secret'))
                ->withUserAgent(config('evenfact.user_agent'))
                ->acceptJson()
                ->asJson()
                ->timeout(config('evenfact_ask.timeout', 30))
                ->connectTimeout(10)
                ->post(config('evenfact_ask.url'), [
                    'version' => self::VERSION,
                    'question' => $question,
                    'now' => now()->utc()->toIso8601ZuluString(),
                    'articles' => array_values(array_map(fn ($a) => [
                        'id' => (string) $a['id'],
                        'outlet' => $a['outlet'],
                        'title' => $a['title'],
                        'description' => $a['description'],
                        'publishedAt' => $a['publishedAt'],
                    ], $articles)),
                ]);
        } catch (Throwable $e) {
            Log::warning('evenfact:ask request failed', ['error' => $e->getMessage()]);
            return null;
        }

        if (!$response->successful()) {
            Log::warning('evenfact:ask request failed', ['status' => $response->status()]);
            return null;
        }

        $decoded = json_decode($response->body(), true);

        return is_array($decoded) ? $decoded : null;
    }
}
