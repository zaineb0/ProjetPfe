<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

/**
 * Role: Handles the overseeing of technician performance, workload distribution, and account status.
 */
class TeamManagementController extends Controller
{
    public function index()
    {
        $technicians = User::where('role', 'technician')
            ->withCount([
                'assignedTickets as active_tickets' => function ($query) {
                    $query->whereNotIn('status', ['resolved', 'closed']);
                }
            ])
            ->get()
            ->map(function ($tech) {
                $tech->avg_resolution_time = Ticket::where('assigned_to', $tech->id)
                    ->where('status', 'resolved')
                    ->whereNotNull('resolved_at')
                    ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
                    ->first()->avg_time ?? 0;

                $tech->resolution_rate = $this->getResolutionRate($tech->id);
                return $tech;
            });

        return Inertia::render('Manager/Team/Index', [
            'technicians' => $technicians
        ]);
    }

    protected function getResolutionRate($userId)
    {
        $total = Ticket::where('assigned_to', $userId)->count();
        if ($total === 0)
            return 0;
        $resolved = Ticket::where('assigned_to', $userId)->where('status', 'resolved')->count();
        return round(($resolved / $total) * 100, 1);
    }

    public function show(User $user)
    {
        if ($user->role !== 'technician') {
            abort(404);
        }

        $user->loadCount([
            'assignedTickets as total_tickets',
            'assignedTickets as open_tickets' => fn($q) => $q->where('status', 'open'),
            'assignedTickets as in_progress_tickets' => fn($q) => $q->where('status', 'in_progress'),
            'assignedTickets as resolved_tickets' => fn($q) => $q->where('status', 'resolved'),
            'assignedTickets as closed_tickets' => fn($q) => $q->where('status', 'closed'),
        ]);

        $user->avg_resolution_time = Ticket::where('assigned_to', $user->id)
            ->where('status', 'resolved')
            ->whereNotNull('resolved_at')
            ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
            ->first()->avg_time ?? 0;

        $user->resolution_rate = $this->getResolutionRate($user->id);

        $recentTickets = Ticket::where('assigned_to', $user->id)
            ->with(['company', 'category'])
            ->latest()
            ->limit(10)
            ->get();

        return Inertia::render('Manager/Team/Show', [
            'technician' => $user,
            'recentTickets' => $recentTickets
        ]);
    }

    public function update(Request $request, User $user)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
        ]);

        $user->update($validated);

        return back()->with('success', 'Technician updated successfully.');
    }

    public function toggleStatus(User $user)
    {
        if (auth()->user()->role !== 'manager') {
            abort(403);
        }

        $user->update(['is_active' => !$user->is_active]);

        $status = $user->is_active ? 'activated' : 'deactivated';
        return back()->with('success', "Technician account {$status}.");
    }
}
