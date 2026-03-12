<?php

namespace App\Services\Contracts;

interface SmsProviderInterface
{
    public function send(string $phone, string $message): SmsResult;
}
