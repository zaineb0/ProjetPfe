<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\UserController; // Assuming this exists or will exist soon, but for now referencing explicitly defined controllers

Route::get('/test', function () {
    return response()->json(['message' => 'API fonctionne!']);
});
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Tickets
    Route::apiResource('tickets', TicketController::class);
    Route::post('tickets/{ticket}/messages', [TicketController::class, 'addMessage']);
    Route::patch('tickets/{ticket}/status', [TicketController::class, 'updateStatus']);

    // Companies
    Route::apiResource('companies', CompanyController::class);

    // Categories
    Route::get('categories', [CategoryController::class, 'index']);
    Route::post('categories', [CategoryController::class, 'store']); // Simple creation for Admin?

    // Users (stub for now if controller missing, but standard users route is common)
    // Route::apiResource('users', UserController::class); 
});
