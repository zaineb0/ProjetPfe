<?php

namespace App\Exports;

use App\Models\Ticket;
use App\Models\Company;
use App\Models\Category;
use App\Models\User;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Carbon\Carbon;

/**
 * Role: Handles the generation of multi-sheet Excel reports for management, covering global performance metrics.
 */
class ManagerReportExport implements WithMultipleSheets
{
    protected $period;

    public function __construct($period)
    {
        $this->period = (int) $period;
    }

    public function sheets(): array
    {
        return [
            new OverviewSheet($this->period),
            new TicketsSheet($this->period),
        ];
    }
}

class OverviewSheet implements FromCollection, WithHeadings, WithTitle
{
    protected $period;

    public function __construct($period)
    {
        $this->period = $period;
    }

    public function title(): string
    {
        return 'Overview';
    }

    public function collection()
    {
        $startDate = Carbon::now()->subDays($this->period);

        return collect([
            ['Metric', 'Value'],
            ['Total Tickets', Ticket::where('created_at', '>=', $startDate)->count()],
            ['Resolved Tickets', Ticket::where('status', 'resolved')->where('resolved_at', '>=', $startDate)->count()],
            ['Report Period', $this->period . ' days'],
            ['Generated At', Carbon::now()->toDateTimeString()],
        ]);
    }

    public function headings(): array
    {
        return ['Summary Report'];
    }
}

class TicketsSheet implements FromCollection, WithHeadings, WithTitle
{
    protected $period;

    public function __construct($period)
    {
        $this->period = $period;
    }

    public function title(): string
    {
        return 'Detailed Tickets';
    }

    public function collection()
    {
        return Ticket::where('created_at', '>=', Carbon::now()->subDays($this->period))
            ->with(['company', 'category', 'assignedTo'])
            ->get()
            ->map(function ($t) {
                return [
                    $t->ticket_number,
                    $t->subject,
                    $t->company->name ?? 'N/A',
                    $t->category->name ?? 'N/A',
                    $t->priority,
                    $t->status,
                    $t->assignedTo->name ?? 'Unassigned',
                    $t->created_at->format('Y-m-d H:i'),
                ];
            });
    }

    public function headings(): array
    {
        return [
            'Ticket #',
            'Subject',
            'Client',
            'Category',
            'Priority',
            'Status',
            'Agent',
            'Created At',
        ];
    }
}
