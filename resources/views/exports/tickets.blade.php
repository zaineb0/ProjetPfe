<!DOCTYPE html>
<html>

<head>
    <meta charset="utf-8">
    <title>Export Tickets</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 12px;
            color: #333;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #3b82f6;
            padding-bottom: 10px;
        }

        .header h1 {
            color: #1e40af;
            margin: 0;
        }

        .info {
            margin-bottom: 20px;
            background: #f8fafc;
            padding: 10px;
            border-radius: 5px;
        }

        .info p {
            margin: 5px 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }

        th,
        td {
            border: 1px solid #e2e8f0;
            padding: 10px;
            text-align: left;
        }

        th {
            background-color: #f1f5f9;
            font-weight: bold;
            color: #475569;
        }

        .badge {
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
        }

        /* Status Badges */
        .status-open {
            background-color: #dbeafe;
            color: #1e40af;
        }

        .status-in_progress {
            background-color: #ffedd5;
            color: #9a3412;
        }

        .status-pending {
            background-color: #fee2e2;
            color: #991b1b;
        }

        .status-resolved {
            background-color: #dcfce7;
            color: #166534;
        }

        .status-closed {
            background-color: #f1f5f9;
            color: #475569;
        }

        /* Priority Colors */
        .priority-critical {
            color: #dc2626;
            font-weight: bold;
        }

        .priority-high {
            color: #ea580c;
        }

        .priority-normal {
            color: #2563eb;
        }

        .priority-low {
            color: #64748b;
        }

        .footer {
            position: fixed;
            bottom: -20px;
            left: 0;
            right: 0;
            text-align: center;
            font-size: 10px;
            color: #94a3b8;
            border-top: 1px solid #e2e8f0;
            padding-top: 10px;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1>Plateforme Helpdesk - Rapport de Tickets</h1>
    </div>

    <div class="info">
        <div style="float: left; width: 50%;">
            <p><strong>Généré par :</strong> {{ $generated_by }}</p>
            <p><strong>Date :</strong> {{ $generated_at->format('d/m/Y H:i') }}</p>
        </div>
        <div style="float: right; width: 50%; text-align: right;">
            <p><strong>Nombre total de tickets :</strong> {{ $tickets->count() }}</p>
        </div>
        <div style="clear: both;"></div>
    </div>

    <table>
        <thead>
            <tr>
                <th>N°</th>
                <th>Sujet</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Client</th>
                <th>Date Création</th>
            </tr>
        </thead>
        <tbody>
            @foreach($tickets as $ticket)
                <tr>
                    <td style="font-family: monospace;">{{ $ticket->ticket_number }}</td>
                    <td>{{ $ticket->subject }}</td>
                    <td>
                        <span class="badge status-{{ $ticket->status }}">{{ $ticket->status }}</span>
                    </td>
                    <td class="priority-{{ $ticket->priority }}">
                        {{ strtoupper($ticket->priority) }}
                    </td>
                    <td>{{ $ticket->company->name ?? 'N/A' }}</td>
                    <td>{{ $ticket->created_at->format('d/m/Y') }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Document confidentiel - Plateforme Ticketing © {{ date('Y') }} - Page 1
    </div>
</body>

</html>