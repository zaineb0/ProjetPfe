<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    \Illuminate\Support\Facades\Log::info('Home route accessed. Auth check: ' . (auth()->check() ? 'true' : 'false'));
    if (auth()->check()) {
        return redirect('/dashboard');
    }
    return redirect('/login');
})->name('home');

Route::get('/home', function () {
    return redirect('/dashboard');
});

// Debug route to check current authenticated user
Route::get('/whoami', function () {
    if (!auth()->check()) {
        return response()->json(['message' => 'Not authenticated']);
    }

    $user = auth()->user();
    return response()->json([
        'id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
        'role' => $user->role,
        'company_id' => $user->company_id,
        'created_at' => $user->created_at,
    ]);
})->name('whoami');

Route::get('/debug-config', function () {
    return response()->json([
        'session_domain' => config('session.domain'),
        'session_driver' => config('session.driver'),
        'session_secure' => config('session.secure_cookie'),
        'sanctum_stateful' => config('sanctum.stateful'),
        'fortify_home' => config('fortify.home'),
        'route_home' => \App\Providers\RouteServiceProvider::HOME ?? 'Not Defined',
        'app_url' => config('app.url'),
    ]);
});

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])->name('dashboard');

    // Technician Dashboard
    Route::middleware(['role:technician'])->group(function () {
        Route::get('/technician/dashboard', [\App\Http\Controllers\TechnicianDashboardController::class, 'index'])
            ->name('technician.dashboard');
        Route::post('/technician/tickets/{ticket}/start', [\App\Http\Controllers\TechnicianDashboardController::class, 'startTicket'])
            ->name('technician.tickets.start');
        Route::get('/technician/export/excel', [\App\Http\Controllers\AdvancedExportController::class, 'exportTechnicianReportExcel'])
            ->name('technician.export.excel');
        Route::get('/technician/export/pdf', [\App\Http\Controllers\AdvancedExportController::class, 'exportTechnicianReportPdf'])
            ->name('technician.export.pdf');
    });

    // Manager Dashboard & Exports
    Route::middleware(['role:manager'])->group(function () {
        Route::get('/manager/dashboard', [\App\Http\Controllers\ManagerDashboardController::class, 'index'])
            ->name('manager.dashboard');
        Route::get('/manager/export/excel', [\App\Http\Controllers\AdvancedExportController::class, 'exportManagerReportExcel'])
            ->name('manager.export.excel');
        Route::get('/manager/export/pdf', [\App\Http\Controllers\AdvancedExportController::class, 'exportManagerReportPdf'])
            ->name('manager.export.pdf');

        // Manager Ticket Actions
        Route::post('/tickets/{ticket}/assign', [\App\Http\Controllers\TicketPageController::class, 'assign'])->name('tickets.assign');
        Route::post('/tickets/{ticket}/priority', [\App\Http\Controllers\TicketPageController::class, 'updatePriority'])->name('tickets.update-priority');

        // Team Management
        Route::get('/manager/team', [\App\Http\Controllers\TeamManagementController::class, 'index'])->name('manager.team.index');
        Route::get('/manager/team/{user}', [\App\Http\Controllers\TeamManagementController::class, 'show'])->name('manager.team.show');
        Route::patch('/manager/team/{user}', [\App\Http\Controllers\TeamManagementController::class, 'update'])->name('manager.team.update');
        Route::post('/manager/team/{user}/toggle', [\App\Http\Controllers\TeamManagementController::class, 'toggleStatus'])->name('manager.team.toggle');

        // Client Management
        Route::get('/manager/clients', [\App\Http\Controllers\ClientController::class, 'index'])->name('manager.clients.index');
        Route::get('/manager/clients/create', [\App\Http\Controllers\ClientController::class, 'create'])->name('manager.clients.create');
        Route::post('/manager/clients', [\App\Http\Controllers\ClientController::class, 'store'])->name('manager.clients.store');
        Route::get('/manager/clients/{client}', [\App\Http\Controllers\ClientController::class, 'show'])->name('manager.clients.show');
        Route::get('/manager/clients/{client}/edit', [\App\Http\Controllers\ClientController::class, 'edit'])->name('manager.clients.edit');
        Route::patch('/manager/clients/{client}', [\App\Http\Controllers\ClientController::class, 'update'])->name('manager.clients.update');
        Route::delete('/manager/clients/{client}', [\App\Http\Controllers\ClientController::class, 'destroy'])->name('manager.clients.destroy');
        Route::post('/manager/clients/{client}/toggle', [\App\Http\Controllers\ClientController::class, 'toggleStatus'])->name('manager.clients.toggle');
        Route::post('/manager/clients/{client}/reset-password', [\App\Http\Controllers\ClientController::class, 'resetPassword'])->name('manager.clients.reset-password');

        // Company Management
        Route::get('/manager/companies', [\App\Http\Controllers\CompanyController::class, 'index'])->name('manager.companies.index');
        Route::get('/manager/companies/create', [\App\Http\Controllers\CompanyController::class, 'create'])->name('manager.companies.create');
        Route::post('/manager/companies', [\App\Http\Controllers\CompanyController::class, 'store'])->name('manager.companies.store');
        Route::get('/manager/companies/{company}', [\App\Http\Controllers\CompanyController::class, 'show'])->name('manager.companies.show');
        Route::get('/manager/companies/{company}/edit', [\App\Http\Controllers\CompanyController::class, 'edit'])->name('manager.companies.edit');
        Route::patch('/manager/companies/{company}', [\App\Http\Controllers\CompanyController::class, 'update'])->name('manager.companies.update');
        Route::delete('/manager/companies/{company}', [\App\Http\Controllers\CompanyController::class, 'destroy'])->name('manager.companies.destroy');
        Route::post('/manager/companies/{company}/toggle', [\App\Http\Controllers\CompanyController::class, 'toggleStatus'])->name('manager.companies.toggle');

        // User Management (Credentials)
        Route::get('/manager/users', [\App\Http\Controllers\UserManagementController::class, 'index'])->name('manager.users.index');

    });

    Route::resource('tickets', \App\Http\Controllers\TicketPageController::class)
        ->only(['index', 'show', 'create', 'store', 'destroy']);

    Route::post('/tickets/{ticket}/messages', [\App\Http\Controllers\TicketPageController::class, 'storeMessage'])
        ->name('tickets.messages.store');

    Route::post('/tickets/{ticket}/status', [\App\Http\Controllers\TicketPageController::class, 'updateStatus'])
        ->name('tickets.update-status');

    Route::get('/tickets/{ticket}/confirm', [\App\Http\Controllers\TicketPageController::class, 'confirmResolution'])
        ->name('tickets.confirm-resolution');

    Route::get('/tickets/{ticket}/reopen', [\App\Http\Controllers\TicketPageController::class, 'reopenTicket'])
        ->name('tickets.reopen');

    Route::get('export/tickets/csv', [\App\Http\Controllers\ExportController::class, 'exportCsv'])->name('tickets.export.csv');
    Route::get('export/tickets/pdf', [\App\Http\Controllers\ExportController::class, 'exportPdf'])->name('tickets.export.pdf');

    // Notifications
    Route::post('/notifications/mark-all-read', function () {
        auth()->user()->unreadNotifications()->update(['read_at' => now()]);
        return response()->json(['success' => true]);
    })->name('notifications.mark-all-read');
});

Route::middleware(['auth'])->group(function () {
    // Email Verification
    Route::post('/email/verify-code', [\App\Http\Controllers\CodeVerificationController::class, 'verify'])
        ->middleware(['throttle:6,1'])
        ->name('verification.verify-code');

    Route::post('/email/verification-notification', [\App\Http\Controllers\CodeVerificationController::class, 'resend'])
        ->middleware(['throttle:6,1'])
        ->name('verification.send');
});

require __DIR__ . '/settings.php';