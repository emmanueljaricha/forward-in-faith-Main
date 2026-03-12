<?php

use Illuminate\Support\Facades\Route;

// SPA catch-all: all non-API routes serve the React app
Route::get('/{any?}', function () {
    return view('welcome');
})->where('any', '.*');
