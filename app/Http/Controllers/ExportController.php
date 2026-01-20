<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;
use League\Csv\Writer;
use Barryvdh\DomPDF\Facade\Pdf;
use SplTempFileObject;

/**
 * Role: Handles general ticket data exports in CSV and PDF formats with basic filtering.
 */
class ExportController extends Controller
{
    public function exportCsv(Request $request)
    {
        $tickets = $this->getFilteredTickets($request);

        $csv = Writer::createFromFileObject(new SplTempFileObject());

        // Add headers
        $csv->insertOne([
            'Numéro',
            'Sujet',
            'Description',
            'Statut',
            'Priorité',
            'Catégorie',
            'Client',
            'Assigné à',
            'Créé le',
            'Résolu le'
        ]);

        foreach ($tickets as $ticket) {
            $csv->insertOne([
                $ticket->ticket_number,
                $ticket->subject,
                $ticket->description,
                $ticket->status,
                $ticket->priority,
                $ticket->category->name ?? 'N/A',
                $ticket->company->name ?? 'N/A',
                $ticket->assignedTo->name ?? 'Non assigné',
                $ticket->created_at->format('Y-m-d H:i:s'),
                $ticket->resolved_at ? $ticket->resolved_at->format('Y-m-d H:i:s') : '',
            ]);
        }

        $filename = 'tickets_export_' . date('Y-m-d_His') . '.csv';

        return response((string) $csv, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => "attachment; filename=\"{$filename}\"",
        ]);
    }

    public function exportPdf(Request $request)
    {
        $tickets = $this->getFilteredTickets($request);

        $pdf = Pdf::loadView('exports.tickets', [
            'tickets' => $tickets,
            'generated_at' => now(),
            'generated_by' => auth()->user()->name,
        ]);

        $filename = 'tickets_export_' . date('Y-m-d_His') . '.pdf';

        return $pdf->download($filename);
    }

    private function getFilteredTickets(Request $request)
    {
        $user = auth()->user();
        $query = Ticket::with(['company', 'category', 'assignedTo', 'creator']);

        // Role based filtering
        if ($user->role === 'client') {
            $query->where('company_id', $user->company_id);
        } elseif ($user->role === 'technician') {
            $query->where('assigned_to', $user->id);
        }

        // Additional filters from request
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('priority')) {
            $query->where('priority', $request->priority);
        }

        return $query->latest()->get();
    }
}
