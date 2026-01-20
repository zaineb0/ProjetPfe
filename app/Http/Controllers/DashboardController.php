<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\Category;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

/**
 * Role: Central dashboard controller that aggregates statistics and redirects users based on their roles.
 */
class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        Log::info('DashboardController index. User: ' . ($user ? $user->email : 'None') . ' Role: ' . ($user ? $user->role : 'None'));

        if ($user->role === 'client') {
            return redirect()->route('tickets.index');
        }

        if ($user->role === 'manager') {
            return redirect()->route('manager.dashboard');
        }

        if ($user->role === 'technician') {
            return redirect()->route('technician.dashboard');
        }

        return Inertia::render('dashboard', [
            'stats' => $this->getGeneralStats($user),
            'ticketsByStatus' => $this->getTicketsByStatus($user),
            'ticketsByPriority' => $this->getTicketsByPriority($user),
            'ticketsByCategory' => $this->getTicketsByCategory($user),
            'ticketsOverTime' => $this->getTicketsOverTime($user),
            'recentTickets' => $this->getRecentTickets($user),
            'avgResolutionTime' => $this->getAverageResolutionTime($user),
        ]);
    }

    private function getBaseQuery($user)
    {
        $query = Ticket::query();

        if ($user->role === 'client') {
            $query->where('company_id', $user->company_id);
        } elseif ($user->role === 'technician') {
            $query->where('assigned_to', $user->id);
        }

        return $query;
    }

    private function getGeneralStats($user)
    {
        $baseQuery = $this->getBaseQuery($user);

        return [
            'total' => (clone $baseQuery)->count(),
            'open' => (clone $baseQuery)->where('status', 'open')->count(),
            'in_progress' => (clone $baseQuery)->where('status', 'in_progress')->count(),
            'critical' => (clone $baseQuery)->where('priority', 'critical')->count(),
        ];
    }

    private function getTicketsByStatus($user)
    {
        return $this->getBaseQuery($user)
            ->select('status', DB::raw('count(*) as count'))
            ->groupBy('status')
            ->get();
    }

    private function getTicketsByPriority($user)
    {
        return $this->getBaseQuery($user)
            ->select('priority', DB::raw('count(*) as count'))
            ->groupBy('priority')
            ->get();
    }

    private function getTicketsByCategory($user)
    {
        return $this->getBaseQuery($user)
            ->join('categories', 'tickets.category_id', '=', 'categories.id')
            ->select('categories.name', DB::raw('count(*) as count'))
            ->groupBy('categories.name')
            ->get();
    }

    private function getTicketsOverTime($user)
    {
        $driver = DB::connection()->getDriverName();
        $dateField = $driver === 'sqlite' ? 'strftime("%Y-%m-%d", tickets.created_at)' : 'DATE(tickets.created_at)';

        $results = $this->getBaseQuery($user)
            ->where('tickets.created_at', '>=', now()->subDays(30))
            ->select(DB::raw("$dateField as date"), DB::raw('count(*) as count'))
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // Fill missing dates with 0
        $dates = collect();
        for ($i = 29; $i >= 0; $i--) {
            $dates->put(now()->subDays($i)->format('Y-m-d'), 0);
        }

        foreach ($results as $result) {
            $dates->put($result->date, $result->count);
        }

        return $dates->map(fn($count, $date) => ['date' => $date, 'count' => $count])->values();
    }

    private function getRecentTickets($user)
    {
        return $this->getBaseQuery($user)
            ->with(['company', 'category', 'assignedTo'])
            ->latest()
            ->limit(5)
            ->get();
    }

    private function getAverageResolutionTime($user)
    {
        $query = $this->getBaseQuery($user)->whereNotNull('resolved_at');

        $driver = DB::connection()->getDriverName();

        if ($driver === 'sqlite') {
            $avgSeconds = $query->select(DB::raw('AVG(strftime("%s", resolved_at) - strftime("%s", created_at)) as avg_time'))
                ->first()
                ->avg_time;
        } else {
            $avgSeconds = $query->select(DB::raw('AVG(TIMESTAMPDIFF(SECOND, created_at, resolved_at)) as avg_time'))
                ->first()
                ->avg_time;
        }

        return $avgSeconds ? round($avgSeconds / 3600, 1) : 0;
    }
}
