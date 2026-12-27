<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Ask the News
    |--------------------------------------------------------------------------
    |
    | POST /api/news/ask answers a reader's question from the last
    | `window_hours` of articles. The answer comes from the evenfact-ask Worker
    | (EVENFACT_ASK_URL, EVENFACT_ASK_SECRET); without them the endpoint returns
    | the most relevant articles only. Contract: docs/ASK-API.md.
    |
    */

    'url' => env('EVENFACT_ASK_URL', ''),

    'secret' => env('EVENFACT_ASK_SECRET', ''),

    'timeout' => (int) env('EVENFACT_ASK_TIMEOUT', 30),

    'window_hours' => (int) env('EVENFACT_ASK_WINDOW_HOURS', 72),

    'max_articles' => (int) env('EVENFACT_ASK_MAX_ARTICLES', 10),

    'cache_minutes' => (int) env('EVENFACT_ASK_CACHE_MINUTES', 15),
];
