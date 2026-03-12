<?php

namespace App\Services;

use App\Services\Contracts\SmsProviderInterface;
use App\Services\Contracts\SmsResult;
use App\Services\Sms\ClickatellProvider;
use App\Services\Sms\LogProvider;

class SmsService
{
    private SmsProviderInterface $primary;
    private ?SmsProviderInterface $fallback;

    public function __construct()
    {
        $this->primary = $this->resolveProvider(config('sms.default', 'log'));
        $fallbackName = config('sms.fallback');
        $this->fallback = $fallbackName ? $this->resolveProvider($fallbackName) : null;
    }

    public function send(string $phone, string $message): SmsResult
    {
        $result = $this->primary->send($phone, $message);

        if (!$result->success && $this->fallback) {
            $result = $this->fallback->send($phone, $message);
        }

        return $result;
    }

    private function resolveProvider(string $name): SmsProviderInterface
    {
        return match ($name) {
            'clickatell' => new ClickatellProvider(),
            default => new LogProvider(),
        };
    }
}
