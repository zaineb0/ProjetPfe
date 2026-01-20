<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use App\Models\Company;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Role: Provides comprehensive dashboard statistics, trends, and alerts specifically for the Manager role.
 */
class ManagerDashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        $period = (int) $request->get('period', 30);

        return Inertia::render('Manager/Dashboard', [
            'stats' => $this->getGlobalStats($period),
            'clientStats' => $this->getStatisticsByClient($period),
            'categoryStats' => $this->getStatisticsByCategory($period),
            'technicianStats' => $this->getStatisticsByTechnician($period),
            'processingTimeStats' => $this->getProcessingTimeStats($period),
            'overdueTickets' => $this->getOverdueTickets(),
            'trends' => $this->getTrendsOverTime($period),
            'alerts' => $this->getDashboardAlerts(),
            'currentPeriod' => $period,
        ]);
    }

    protected function getDashboardAlerts()
    {
        $now = Carbon::now();
        $alerts = [];

        // SLA Near Deadline
        $nearDeadline = Ticket::whereNotIn('status', ['resolved', 'closed'])
            ->whereNotNull('resolution_due_at')
            ->where('resolution_due_at', '>', $now)
            ->where('resolution_due_at', '<=', $now->copy()->addHours(4))
            ->with(['assignedTo'])
            ->get();

        foreach ($nearDeadline as $ticket) {
            $alerts[] = [
                'type' => 'sla_warning',
                'severity' => 'high',
                'message' => "Ticket #{$ticket->ticket_number} is approaching SLA deadline.",
                'ticket_id' => $ticket->id,
            ];
        }

        // Overloaded Technicians
        $overloadedTechs = User::where('role', 'technician')
            ->leftJoin('tickets', 'users.id', '=', 'tickets.assigned_to')
            ->whereNotIn('tickets.status', ['resolved', 'closed'])
            ->select('users.id', 'users.name', DB::raw('count(tickets.id) as active_tickets'))
            ->groupBy('users.id', 'users.name')
            ->having('active_tickets', '>', 5)
            ->get();

        foreach ($overloadedTechs as $tech) {
            $alerts[] = [
                'type' => 'tech_overload',
                'severity' => 'medium',
                'message' => "Technician {$tech->name} has {$tech->active_tickets} active tickets.",
                'user_id' => $tech->id,
            ];
        }

        return $alerts;
    }

    protected function getGlobalStats($period)
    {
        $now = Carbon::now();
        $startDate = $now->copy()->subDays($period);

        return [
            'total_tickets' => Ticket::where('created_at', '>=', $startDate)->count(),
            'open_tickets' => Ticket::where('status', 'open')->count(),
            'in_progress_tickets' => Ticket::where('status', 'in_progress')->count(),
            'closed_tickets' => Ticket::where('status', 'closed')->count(),
            'created_today' => Ticket::whereDate('created_at', Carbon::today())->count(),
            'created_this_week' => Ticket::where('created_at', '>=', Carbon::now()->startOfWeek())->count(),
            'resolved_this_month' => Ticket::where('status', 'resolved')
                ->where('resolved_at', '>=', $startDate)
                ->count(),
            'avg_resolution_time' => round(Ticket::where('status', 'resolved')
                ->where('resolved_at', '>=', $startDate)
                ->whereNotNull('resolved_at')
                ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
                ->first()->avg_time ?? 0, 1),
            'resolution_rate' => $this->getGlobalResolutionRate($period),
            'overdue_count' => Ticket::whereNotIn('status', ['resolved', 'closed'])
                ->where(function ($query) use ($now) {
                    $query->where('created_at', '<=', $now->copy()->subDays(7))
                        ->orWhere('resolution_due_at', '<', $now);
                })
                ->count(),
            'sla_compliance' => $this->getSlaComplianceRate($period),
        ];
    }

    protected function getSlaComplianceRate($period)
    {
        $startDate = Carbon::now()->subDays($period);
        $totalResolved = Ticket::where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->count();

        if ($totalResolved === 0)
            return 100;

        $respected = Ticket::where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->where('sla_status', 'respected')
            ->count();

        return round(($respected / $totalResolved) * 100, 1);
    }

    protected function getGlobalResolutionRate($period)
    {
        $startDate = Carbon::now()->subDays($period);
        $total = Ticket::where('created_at', '>=', $startDate)->count();
        if ($total === 0)
            return 0;
        $resolved = Ticket::where('status', 'resolved')
            ->where('resolved_at', '>=', $startDate)
            ->count();
        return round(($resolved / $total) * 100, 1);
    }

    protected function getStatisticsByClient($period)
    {
        return Ticket::where('tickets.created_at', '>=', Carbon::now()->subDays($period))
            ->join('companies', 'tickets.company_id', '=', 'companies.id')
            ->select(
                'companies.name',
                DB::raw('count(*) as total'),
                DB::raw("SUM(CASE WHEN tickets.status = 'open' THEN 1 ELSE 0 END) as open"),
                DB::raw("SUM(CASE WHEN tickets.status = 'resolved' THEN 1 ELSE 0 END) as resolved"),
                DB::raw("AVG(CASE WHEN tickets.status = 'resolved' THEN TIMESTAMPDIFF(HOUR, tickets.created_at, tickets.resolved_at) ELSE NULL END) as avg_resolution_time")
            )
            ->groupBy('companies.name', 'tickets.company_id')
            ->orderBy('total', 'desc')
            ->limit(10)
            ->get();
    }

    protected function getStatisticsByCategory($period)
    {
        $startDate = Carbon::now()->subDays($period);
        $total = Ticket::where('created_at', '>=', $startDate)->count();
        return Ticket::where('tickets.created_at', '>=', $startDate)
            ->join('categories', 'tickets.category_id', '=', 'categories.id')
            ->select(
                'categories.name',
                DB::raw('count(*) as total'),
                DB::raw("ROUND((count(*) / " . max(1, $total) . ") * 100, 1) as percentage"),
                DB::raw("SUM(CASE WHEN tickets.status = 'open' THEN 1 ELSE 0 END) as open"),
                DB::raw("AVG(CASE WHEN tickets.status = 'resolved' THEN TIMESTAMPDIFF(HOUR, tickets.created_at, tickets.resolved_at) ELSE NULL END) as avg_resolution_time")
            )
            ->groupBy('categories.name', 'tickets.category_id')
            ->get();
    }

    protected function getStatisticsByTechnician($period)
    {
        $startDate = Carbon::now()->subDays($period);

        return User::where('role', 'technician')
            ->leftJoin('tickets', function ($join) use ($startDate) {
                $join->on('users.id', '=', 'tickets.assigned_to')
                    ->where('tickets.created_at', '>=', $startDate);
            })
            ->select(
                'users.id',
                'users.name',
                'users.avatar',
                DB::raw('count(tickets.id) as total_assigned'),
                DB::raw("SUM(CASE WHEN tickets.status = 'in_progress' THEN 1 ELSE 0 END) as in_progress"),
                DB::raw("SUM(CASE WHEN tickets.status = 'resolved' THEN 1 ELSE 0 END) as resolved_total"),
                DB::raw("AVG(CASE WHEN tickets.status = 'resolved' THEN TIMESTAMPDIFF(HOUR, tickets.created_at, tickets.resolved_at) ELSE NULL END) as avg_resolution_time")
            )
            ->groupBy('users.id', 'users.name', 'users.avatar')
            ->get()
            ->map(function ($tech) {
                $tech->resolution_rate = $tech->total_assigned > 0 ? round(($tech->resolved_total / $tech->total_assigned) * 100, 1) : 0;
                $tech->performance_badge = $tech->resolution_rate > 80 ? 'good' : ($tech->resolution_rate > 50 ? 'average' : 'attention');
                return $tech;
            });
    }

    protected function getProcessingTimeStats($period)
    {
        return Ticket::where('created_at', '>=', Carbon::now()->subDays($period))
            ->select(
                'priority',
                DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time')
            )
            ->where('status', 'resolved')
            ->whereNotNull('resolved_at')
            ->groupBy('priority')
            ->get();
    }

    protected function getOverdueTickets()
    {
        return Ticket::whereNotIn('status', ['resolved', 'closed'])
            ->where('created_at', '<=', Carbon::now()->copy()->subDays(7))
            ->with(['company', 'assignedTo'])
            ->orderBy('created_at', 'asc')
            ->limit(20)
            ->get();
    }

    protected function getTrendsOverTime($period)
    {
        $days = [];
        $createdData = [];
        $resolvedData = [];
        $overdueData = [];

        $step = $period > 30 ? ceil($period / 15) : 1;

        for ($i = $period - 1; $i >= 0; $i -= $step) {
            $date = Carbon::now()->subDays($i)->toDateString();
            $days[] = Carbon::now()->subDays($i)->format($period > 30 ? 'd/m' : 'd/m');

            $createdData[] = Ticket::whereDate('created_at', $date)->count();
            $resolvedData[] = Ticket::where('status', 'resolved')->whereDate('resolved_at', $date)->count();
            $overdueData[] = Ticket::whereNotIn('status', ['resolved', 'closed'])
                ->whereDate('created_at', '<', Carbon::now()->subDays(7 + $i)->toDateString())
                ->count();
        }

        return [
            'labels' => $days,
            'created' => $createdData,
            'resolved' => $resolvedData,
            'overdue' => $overdueData,
        ];
    }
}
