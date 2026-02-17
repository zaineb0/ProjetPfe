<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;


use App\Http\Controllers\Api\TicketController;
use App\Http\Controllers\Api\CompanyController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\AuthController;

Route::get('/test', function () {
    return response()->json(['message' => 'API fonctionne!']);
});

Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('/logout', [AuthController::class, 'logout']);

    // Tickets
    Route::apiResource('tickets', TicketController::class)->names('api.tickets');
    Route::post('tickets/{ticket}/messages', [TicketController::class, 'addMessage']);
    Route::patch('tickets/{ticket}/status', [TicketController::class, 'updateStatus']);

    // Companies
    Route::apiResource('companies', CompanyController::class)->names('api.companies');

    // Categories
    Route::get('categories', [CategoryController::class, 'index']);
    Route::post('categories', [CategoryController::class, 'store']); // Simple creation for managers?

    // Users (stub for now if controller missing, but standard users route is common)
    // Route::apiResource('users', UserController::class); 
});
