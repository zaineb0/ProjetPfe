<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * Role: Handles CRUD operations for companies (organizations). 
 * Managers can create, update, and manage companies which clients belong to.
 */
class CompanyController extends Controller
{
    /**
     * Display a listing of companies.
     */
    public function index()
    {
        $companies = Company::withCount([
            'users' => function ($query) {
                $query->where('role', 'client');
            }
        ])
            ->withCount('tickets')
            ->with([
                'users' => function ($query) {
                    $query->where('role', 'client')->select('id', 'name', 'email', 'company_id');
                }
            ])
            ->orderBy('name')
            ->get();

        return Inertia::render('Manager/Companies/Index', [
            'companies' => $companies
        ]);
    }

    /**
     * Show the form for creating a new company.
     */
    public function create()
    {
        return Inertia::render('Manager/Companies/Create');
    }

    /**
     * Store a newly created company in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:companies,email',
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:500',
            'email_domain' => 'nullable|string|max:255',
            'sla_response_time' => 'nullable|integer|min:1',
            'sla_resolution_time' => 'nullable|integer|min:1',
        ]);

        $company = Company::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'address' => $validated['address'] ?? null,
            'email_domain' => $validated['email_domain'] ?? null,
            'sla_response_time' => $validated['sla_response_time'] ?? 24,
            'sla_resolution_time' => $validated['sla_resolution_time'] ?? 72,
            'is_active' => true,
        ]);

        return redirect()->route('manager.companies.index')
            ->with('success', 'Société créée avec succès.');
    }

    /**
     * Display the specified company.
     */
    public function show(Company $company)
    {
        $company->load([
            'users' => function ($query) {
                $query->where('role', 'client');
            }
        ]);

        $company->loadCount('tickets');

        $tickets = $company->tickets()
            ->with(['creator', 'category', 'assignedTo'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Manager/Companies/Show', [
            'company' => $company,
            'tickets' => $tickets
        ]);
    }

    /**
     * Show the form for editing the specified company.
     */
    public function edit(Company $company)
    {
        return Inertia::render('Manager/Companies/Edit', [
            'company' => $company
        ]);
    }

    /**
     * Update the specified company in storage.
     */
    public function update(Request $request, Company $company)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255|unique:companies,email,' . $company->id,
            'phone' => 'nullable|string|max:50',
            'address' => 'nullable|string|max:500',
            'email_domain' => 'nullable|string|max:255',
            'sla_response_time' => 'nullable|integer|min:1',
            'sla_resolution_time' => 'nullable|integer|min:1',
            'is_active' => 'boolean',
        ]);

        $company->update($validated);

        return redirect()->route('manager.companies.index')
            ->with('success', 'Société mise à jour avec succès.');
    }

    /**
     * Toggle the active status of the specified company.
     */
    public function toggleStatus(Company $company)
    {
        $company->update(['is_active' => !$company->is_active]);

        return redirect()->back()
            ->with('success', $company->is_active ? 'Société activée.' : 'Société désactivée.');
    }

    /**
     * Remove the specified company from storage.
     */
    public function destroy(Company $company)
    {
        // Check if company has users
        if ($company->users()->count() > 0) {
            return redirect()->back()
                ->with('error', 'Impossible de supprimer une société avec des utilisateurs associés.');
        }

        $company->delete();

        return redirect()->route('manager.companies.index')
            ->with('success', 'Société supprimée avec succès.');
    }
}
