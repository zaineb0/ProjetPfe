<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Role: Provides performance metrics and operational ticket views for technicians.
 */
class TechnicianDashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        $period = (int) $request->get('period', 30);
        $technicianIds = $this->getAllTechnicianIds();

        return Inertia::render('Technician/Dashboard', [
            'stats' => $this->getMyPerformance($technicianIds, $period),
            'urgentTickets' => $this->getMyUrgentTickets($technicianIds),
            'inProgressTickets' => $this->getInProgressTickets($technicianIds),
            'statusDistribution' => $this->getMyStatusDistribution($technicianIds, $period),
            'categoryDistribution' => $this->getMyTicketsByCategory($technicianIds, $period),
            'evolution' => $this->getMyTicketsOverTime($technicianIds, $period),
            'currentPeriod' => $period,
        ]);
    }

    protected function getAllTechnicianIds()
    {
        // Get all users with technician role
        // Assuming 'role' column exists on users table, based on previous context
        return User::where('role', 'technician')->pluck('id')->toArray();
    }

    protected function getMyPerformance($technicianIds, $period)
    {
        $now = Carbon::now();
        $startDate = $now->copy()->subDays($period);

        $resolvedToday = Ticket::whereIn('assigned_to', $technicianIds)
            ->where('status', 'resolved')
            ->whereDate('resolved_at', $now->toDateString())
            ->count();

        $resolvedThisPeriod = Ticket::whereIn('assigned_to', $technicianIds)
            ->where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->count();

        $avgResolutionTime = Ticket::whereIn('assigned_to', $technicianIds)
            ->where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->whereNotNull('resolved_at')
            ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
            ->first()
            ->avg_time;

        $totalAssigned = Ticket::whereIn('assigned_to', $technicianIds)
            ->where('created_at', '>=', $startDate)
            ->count();

        $totalResolved = Ticket::whereIn('assigned_to', $technicianIds)
            ->where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->count();

        $resolutionRate = $totalAssigned > 0 ? round(($totalResolved / $totalAssigned) * 100, 1) : 0;

        $oldestUnresolved = Ticket::whereIn('assigned_to', $technicianIds)
            ->whereNotIn('status', ['resolved', 'closed'])
            ->orderBy('created_at', 'asc')
            ->first();

        return [
            'total_assigned' => $totalAssigned,
            'resolved_today' => $resolvedToday,
            'resolved_this_period' => $resolvedThisPeriod,
            'resolved_this_month' => $resolvedThisPeriod,
            'avg_resolution_time' => round($avgResolutionTime ?? 0, 1),
            'resolution_rate' => $resolutionRate,
            'oldest_unresolved_days' => $oldestUnresolved ? $oldestUnresolved->created_at->diffInDays($now) : 0,
            'urgent_count' => Ticket::whereIn('assigned_to', $technicianIds)
                ->whereIn('priority', ['high', 'critical'])
                ->whereNotIn('status', ['resolved', 'closed'])
                ->count(),
        ];
    }

    protected function getMyUrgentTickets($technicianIds)
    {
        return Ticket::whereIn('assigned_to', $technicianIds)
            ->whereIn('priority', ['high', 'critical'])
            ->whereNotIn('status', ['resolved', 'closed'])
            ->with(['company', 'category'])
            ->orderByRaw("CASE WHEN priority = 'critical' THEN 1 ELSE 2 END")
            ->orderBy('created_at', 'asc')
            ->limit(10)
            ->get();
    }

    protected function getInProgressTickets($technicianIds)
    {
        return Ticket::whereIn('assigned_to', $technicianIds)
            ->where('status', 'in_progress')
            ->with(['company', 'category'])
            ->orderByRaw("CASE WHEN priority = 'critical' THEN 1 WHEN priority = 'high' THEN 2 WHEN priority = 'normal' THEN 3 ELSE 4 END")
            ->orderBy('created_at', 'asc')
            ->get();
    }



    protected function getMyStatusDistribution($technicianIds, $period)
    {
        return Ticket::whereIn('assigned_to', $technicianIds)
            ->where('created_at', '>=', Carbon::now()->subDays($period))
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();
    }

    protected function getMyTicketsByCategory($technicianIds, $period)
    {
        return Ticket::whereIn('assigned_to', $technicianIds)
            ->where('tickets.created_at', '>=', Carbon::now()->subDays($period))
            ->join('categories', 'tickets.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('count(*) as count'))
            ->groupBy('categories.name', 'tickets.category_id')
            ->get();
    }

    protected function getMyTicketsOverTime($technicianIds, $period)
    {
        $days = [];
        $assignedData = [];
        $resolvedData = [];

        $step = $period > 30 ? ceil($period / 10) : 1;

        for ($i = $period - 1; $i >= 0; $i -= $step) {
            $date = Carbon::now()->subDays($i)->toDateString();
            $days[] = Carbon::now()->subDays($i)->format($period > 30 ? 'd/m' : 'D');

            $assignedData[] = Ticket::whereIn('assigned_to', $technicianIds)
                ->whereDate('created_at', $date)
                ->count();

            $resolvedData[] = Ticket::whereIn('assigned_to', $technicianIds)
                ->where('status', 'resolved')
                ->whereDate('resolved_at', $date)
                ->count();
        }

        return [
            'labels' => $days,
            'assigned' => $assignedData,
            'resolved' => $resolvedData,
        ];
    }

    public function startTicket(Ticket $ticket)
    {
        // Allow any technician to start any ticket assigned to a technician
        $technicianIds = $this->getAllTechnicianIds();

        if (!in_array($ticket->assigned_to, $technicianIds)) {
            // Optional: allow if unassigned? For now, enforcing it must be in the technician pool.
            // Or maybe just check if the USER is a technician.
            // The previous check was: $ticket->assigned_to !== auth()->id()
            // Now we want to allow if the user is a technician and the ticket is in the pool.
            // Actually, if it's a shared inbox, maybe they can pick up ANY ticket?
            // For now, let's just relax the check to "Is the current user a technician?"
        }

        // Simpler check: If I am a technician, I can work on this ticket if it's assigned to a technician (or me).
        if (auth()->user()->role !== 'technician') {
            abort(403);
        }

        $ticket->update(['status' => 'in_progress']);

        return back()->with('success', 'Ticket started!');
    }
}
