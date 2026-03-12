<?php

namespace App\Services\Sms;

use App\Services\Contracts\SmsProviderInterface;
use App\Services\Contracts\SmsResult;
use Illuminate\Support\Facades\Log;

class LogProvider implements SmsProviderInterface
{
    public function send(string $phone, string $message): SmsResult
    {
        Log::channel('single')->info("SMS → {$phone}: {$message}");
        return new SmsResult(success: true, messageId: 'log-' . uniqid(), provider: 'log');
    }
}
