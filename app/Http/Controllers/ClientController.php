<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\ManagerAccount;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

/**
 * Role: Handles CRUD operations for client users.
 * Managers can create, update, and manage client accounts which must belong to a company.
 */
class ClientController extends Controller
{
    /**
     * Display a listing of clients grouped by company.
     */
    public function index()
    {
        // Fetch clients (users with role 'client')
        $clients = User::where('role', 'client')
            ->with('company')
            ->withCount('tickets as tickets_count') // Count all tickets
            ->withCount([
                'tickets as open_tickets' => function ($query) {
                    $query->whereNotIn('status', ['resolved', 'closed']);
                }
            ])
            ->latest()
            ->get()
            ->map(function ($client) {
                // Calculate average resolution time (simple approximation or placeholder)
                // For a real app, this might be a separate computed attribute or cached value
                // Use the loaded relationship (which defaults to assignedTickets)
    
                // Note: We can't easily access the relation here unless we eagerly load it with ->with('assignedTickets')
                // For now, let's keep the resolution time as a placeholder to avoid N+1 issues
                $avgTime = 0;

                return [
                    'id' => $client->id,
                    'name' => $client->name,
                    'email' => $client->email,
                    'company' => $client->company ? $client->company->name : 'N/A',
                    'tickets_count' => $client->tickets_count,
                    'open_tickets' => $client->open_tickets,
                    'avg_resolution_time' => 0, // Placeholder
                    'top_category' => null, // Placeholder
                ];
            });


        return Inertia::render('Manager/Clients/Index', [
            'clients' => $clients
        ]);
    }

    /**
     * Show the form for creating a new client.
     */
    public function create(Request $request)
    {
        $companies = Company::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Manager/Clients/Create', [
            'companies' => $companies,
            'selected_company_id' => $request->query('company_id')
        ]);
    }

    /**
     * Store a newly created client in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email',
            'company_id' => 'required|exists:companies,id',
            'phone' => 'nullable|string|max:50',
            'generate_password' => 'boolean',
            'password' => 'required_if:generate_password,false|nullable|string|min:8|confirmed',
        ]);

        // Generate random password or use provided one
        $password = $validated['generate_password'] ?? true
            ? Str::random(10)
            : $validated['password'];

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $password,
            'company_id' => $validated['company_id'],
            'phone' => $validated['phone'] ?? null,
            'role' => 'client',
            'is_active' => true,
            'email_verified_at' => now(), // Auto-verify since created by manager
        ]);

        // Log credentials for manager visibility
        ManagerAccount::create([
            'email' => $validated['email'],
            'password' => $password,
        ]);

        // Send credentials to the new user
        try {
            $user->notify(new \App\Notifications\NewUserCredentialsNotification($password));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to send welcome email: " . $e->getMessage());
        }

        return redirect()->route('manager.clients.index')
            ->with('success', 'Client créé avec succès. Les identifiants ont été envoyés par email.');
    }

    /**
     * Display the specified client.
     */
    public function show(User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        $client->load('company');

        $tickets = $client->tickets()
            ->with(['category', 'assignedTo'])
            ->latest()
            ->paginate(15);

        // Get some stats
        $stats = [
            'total_tickets' => $client->tickets()->count(),
            'open_tickets' => $client->tickets()->whereNotIn('status', ['resolved', 'closed'])->count(),
            'resolved_tickets' => $client->tickets()->where('status', 'resolved')->count(),
        ];

        return Inertia::render('Manager/Clients/Show', [
            'client' => $client,
            'tickets' => $tickets,
            'stats' => $stats,
        ]);
    }

    /**
     * Show the form for editing the specified client.
     */
    public function edit(User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        $companies = Company::where('is_active', true)
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Manager/Clients/Edit', [
            'client' => $client,
            'companies' => $companies,
        ]);
    }

    /**
     * Update the specified client in storage.
     */
    public function update(Request $request, User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:users,email,' . $client->id,
            'company_id' => 'required|exists:companies,id',
            'phone' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ]);

        $client->update($validated);

        return redirect()->route('manager.clients.index')
            ->with('success', 'Client mis à jour avec succès.');
    }

    /**
     * Toggle the active status of the specified client.
     */
    public function toggleStatus(User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        $client->update(['is_active' => !$client->is_active]);

        return redirect()->back()
            ->with('success', $client->is_active ? 'Client activé.' : 'Client désactivé.');
    }

    /**
     * Reset the password for the specified client.
     */
    public function resetPassword(User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        $newPassword = Str::random(10);

        $client->update(['password' => $newPassword]);

        // Update manager account record
        ManagerAccount::updateOrCreate(
            ['email' => $client->email],
            ['password' => $newPassword]
        );

        // Send new credentials
        try {
            $client->notify(new \App\Notifications\NewUserCredentialsNotification($newPassword));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error("Failed to send password reset email: " . $e->getMessage());
        }

        return redirect()->back()
            ->with('success', 'Nouveau mot de passe envoyé au client.');
    }

    /**
     * Remove the specified client from storage.
     */
    public function destroy(User $client)
    {
        if ($client->role !== 'client') {
            abort(404);
        }

        // Delete associated manager account
        ManagerAccount::where('email', $client->email)->delete();

        $client->delete();

        return redirect()->route('manager.clients.index')
            ->with('success', 'Client supprimé avec succès.');
    }
}
