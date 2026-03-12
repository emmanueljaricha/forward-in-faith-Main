<?php

namespace App\Services\Sms;

use App\Services\Contracts\SmsProviderInterface;
use App\Services\Contracts\SmsResult;
use Illuminate\Support\Facades\Http;

class ClickatellProvider implements SmsProviderInterface
{
    public function send(string $phone, string $message): SmsResult
    {
        $apiKey = config('sms.clickatell.api_key');
        if (empty($apiKey)) {
            return new SmsResult(success: false, error: 'Clickatell API key not configured', provider: 'clickatell');
        }

        try {
            $response = Http::timeout(10)
                ->withHeaders(['Authorization' => $apiKey, 'Content-Type' => 'application/json'])
                ->post('https://platform.clickatell.com/messages', [
                    'messages' => [['channel' => 'sms', 'to' => $phone, 'content' => $message]],
                ]);

            if ($response->successful()) {
                $msgId = $response->json('messages.0.apiMessageId');
                return new SmsResult(success: true, messageId: $msgId, provider: 'clickatell');
            }

            return new SmsResult(success: false, error: $response->body(), provider: 'clickatell');
        } catch (\Exception $e) {
            return new SmsResult(success: false, error: $e->getMessage(), provider: 'clickatell');
        }
    }
}
