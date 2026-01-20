<?php

namespace App\Exports;

use App\Models\Ticket;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithTitle;
use Maatwebsite\Excel\Concerns\WithMultipleSheets;
use Carbon\Carbon;

/**
 * Role: Generates personalized performance Excel reports for individual technicians.
 */
class TechnicianReportExport implements WithMultipleSheets
{
    protected $userId;

    public function __construct($userId)
    {
        $this->userId = $userId;
    }

    public function sheets(): array
    {
        return [
            new MyPerformanceSheet($this->userId),
            new MyTicketsSheet($this->userId),
        ];
    }
}

class MyPerformanceSheet implements FromCollection, WithHeadings, WithTitle
{
    protected $userId;

    public function __construct($userId)
    {
        $this->userId = $userId;
    }

    public function title(): string
    {
        return 'My Performance';
    }

    public function collection()
    {
        $now = Carbon::now();
        $total = Ticket::where('assigned_to', $this->userId)->count();
        $resolved = Ticket::where('assigned_to', $this->userId)->where('status', 'resolved')->count();

        return collect([
            ['Metric', 'Value'],
            ['Total Tickets Assigned', $total],
            ['Total Tickets Resolved', $resolved],
            ['Resolution Rate', ($total > 0 ? round(($resolved / $total) * 100, 1) : 0) . '%'],
            ['Report Generated At', $now->toDateTimeString()],
        ]);
    }

    public function headings(): array
    {
        return ['Personal Performance Report'];
    }
}

class MyTicketsSheet implements FromCollection, WithHeadings, WithTitle
{
    protected $userId;

    public function __construct($userId)
    {
        $this->userId = $userId;
    }

    public function title(): string
    {
        return 'My Tickets';
    }

    public function collection()
    {
        return Ticket::where('assigned_to', $this->userId)
            ->with(['company', 'category'])
            ->get()
            ->map(function ($t) {
                return [
                    $t->ticket_number,
                    $t->subject,
                    $t->company->name ?? 'N/A',
                    $t->category->name ?? 'N/A',
                    $t->priority,
                    $t->status,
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
            'Created At',
        ];
    }
}
