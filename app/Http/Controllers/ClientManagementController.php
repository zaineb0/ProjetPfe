<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

/**
 * Role: Handles the management and display of client accounts and their associated ticket statistics.
 */
class ClientManagementController extends Controller
{
    public function index()
    {
        $clients = \App\Models\User::where('role', 'client')
            ->get()
            ->map(function ($client) {
                $client->tickets_count = Ticket::where('user_id', $client->id)->count();

                $client->open_tickets = Ticket::where('user_id', $client->id)
                    ->whereNotIn('status', ['resolved', 'closed'])
                    ->count();

                $client->avg_resolution_time = Ticket::where('user_id', $client->id)
                    ->where('status', 'resolved')
                    ->whereNotNull('resolved_at')
                    ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
                    ->first()->avg_time ?? 0;

                $client->top_category = Ticket::where('user_id', $client->id)
                    ->join('categories', 'tickets.category_id', '=', 'categories.id')
                    ->select('categories.name', DB::raw('count(*) as count'))
                    ->groupBy('categories.name')
                    ->orderBy('count', 'desc')
                    ->first();

                return $client;
            });

        return Inertia::render('Manager/Clients/Index', [
            'clients' => $clients
        ]);
    }

    public function show(Company $client)
    {
        $tickets = Ticket::where('company_id', $client->id)
            ->with(['creator', 'category', 'assignedTo'])
            ->latest()
            ->paginate(15);

        return Inertia::render('Manager/Clients/Show', [
            'client' => $client,
            'tickets' => $tickets
        ]);
    }
}
