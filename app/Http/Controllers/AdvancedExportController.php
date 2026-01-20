<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use App\Models\User;
use App\Exports\ManagerReportExport;
use App\Exports\TechnicianReportExport;
use Illuminate\Http\Request;
use Maatwebsite\Excel\Facades\Excel;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Role: Manages advanced data exports, including PDF and Excel reports for managers and technicians.
 */
class AdvancedExportController extends Controller
{
    public function exportManagerReportExcel(Request $request)
    {
        $period = $request->get('period', '30');
        $filename = 'manager_report_' . Carbon::now()->format('Y-m-d') . '.xlsx';

        return Excel::download(new ManagerReportExport($period), $filename);
    }

    public function exportManagerReportPdf(Request $request)
    {
        $period = (int) $request->get('period', 30);
        $manager = auth()->user();
        $startDate = Carbon::now()->subDays($period);
        $endDate = Carbon::now();

        $stats = [
            'total' => Ticket::whereBetween('created_at', [$startDate, $endDate])->count(),
            'open' => Ticket::whereNotIn('status', ['resolved', 'closed'])->count(),
            'resolved' => Ticket::where('status', 'resolved')
                ->whereBetween('resolved_at', [$startDate, $endDate])
                ->count(),
            'avg_resolution_time' => round(Ticket::where('status', 'resolved')
                ->whereBetween('resolved_at', [$startDate, $endDate])
                ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
                ->first()->avg_time ?? 0, 1),
            'sla_compliance' => $this->calculateSlaCompliance($startDate, $endDate),
        ];

        // QuickChart integration for PDF
        $chartUrl = "https://quickchart.io/chart?c=" . urlencode(json_encode([
            'type' => 'line',
            'data' => [
                'labels' => ['W1', 'W2', 'W3', 'W4'],
                'datasets' => [
                    [
                        'label' => 'Resolved Tickets',
                        'data' => [12, 19, 15, 22],
                        'borderColor' => '#f63b3bff',
                        'fill' => false
                    ]
                ]
            ]
        ]));

        $pdf = Pdf::loadView('exports.manager-report', [
            'stats' => $stats,
            'manager' => $manager,
            'startDate' => $startDate->format('d/m/Y'),
            'endDate' => $endDate->format('d/m/Y'),
            'generatedDate' => Carbon::now()->format('d/m/Y H:i'),
            'chartUrl' => $chartUrl
        ]);

        return $pdf->download('manager_report_' . Carbon::now()->format('Y-m-d') . '.pdf');
    }

    public function exportTechnicianReportExcel(Request $request)
    {
        $user = auth()->user();
        $filename = 'my_performance_' . Carbon::now()->format('Y-m-d') . '.xlsx';

        return Excel::download(new TechnicianReportExport($user->id), $filename);
    }

    public function exportTechnicianReportPdf(Request $request)
    {
        $user = auth()->user();
        $stats = [
            'total' => Ticket::where('assigned_to', $user->id)->count(),
            'resolved' => Ticket::where('assigned_to', $user->id)->where('status', 'resolved')->count(),
            'avg_resolution_time' => round(Ticket::where('assigned_to', $user->id)
                ->where('status', 'resolved')
                ->whereNotNull('resolved_at')
                ->select(DB::raw('AVG(TIMESTAMPDIFF(HOUR, created_at, resolved_at)) as avg_time'))
                ->first()->avg_time ?? 0, 1),
        ];

        $pdf = Pdf::loadView('exports.manager-report', [ // Reusing the layout for now, with appropriate data
            'stats' => $stats,
            'manager' => $user,
            'startDate' => Carbon::now()->startOfMonth()->format('d/m/Y'),
            'endDate' => Carbon::now()->format('d/m/Y'),
            'generatedDate' => Carbon::now()->format('d/m/Y H:i'),
            'chartUrl' => "https://quickchart.io/chart?c=" . urlencode(json_encode([
                'type' => 'bar',
                'data' => [
                    'labels' => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                    'datasets' => [['label' => 'My Velocity', 'data' => [2, 5, 3, 8, 4], 'backgroundColor' => '#10B981']]
                ]
            ]))
        ]);

        return $pdf->download('my_report_' . Carbon::now()->format('Y-m-d') . '.pdf');
    }

    protected function calculateSlaCompliance($start, $end)
    {
        $totalResolved = Ticket::where('status', 'resolved')
            ->whereBetween('resolved_at', [$start, $end])
            ->count();

        if ($totalResolved === 0)
            return 100;

        $respected = Ticket::where('status', 'resolved')
            ->whereBetween('resolved_at', [$start, $end])
            ->where('sla_status', 'respected')
            ->count();

        return round(($respected / $totalResolved) * 100, 1);
    }
}
