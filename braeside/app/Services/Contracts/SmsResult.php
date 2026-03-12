<?php

namespace App\Services\Contracts;

class SmsResult
{
    public function __construct(
        public readonly bool $success,
        public readonly ?string $messageId = null,
        public readonly ?string $error = null,
        public readonly ?string $provider = null,
    ) {}
}
