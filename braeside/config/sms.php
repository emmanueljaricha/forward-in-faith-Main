<?php

return [
    'default' => env('SMS_PROVIDER', 'log'),
    'fallback' => env('SMS_FALLBACK', null),

    'clickatell' => [
        'api_key' => env('SMS_CLICKATELL_API_KEY'),
        'from' => env('SMS_CLICKATELL_FROM'),
    ],

    'bulksms' => [
        'token_id' => env('SMS_BULKSMS_TOKEN_ID'),
        'token_secret' => env('SMS_BULKSMS_TOKEN_SECRET'),
    ],
];
