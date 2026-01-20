<?php

namespace App\Services;

use App\Models\User;
use App\Models\Ticket;
use Carbon\Carbon;

/**
 * Role: Provides core business logic for ticket operations, such as SLA calculations and automated assignment.
 */
class TicketService
{
    /**
     * Calculate SLA due dates based on priority.
     * 
     * @param string $priority
     * @return array ['response_due_at', 'resolution_due_at']
     */
    public function calculateSla(string $priority): array
    {
        $now = Carbon::now();

        switch ($priority) {
            case 'critical':
                $responseHours = 1;
                $resolutionHours = 4;
                break;
            case 'high':
                $responseHours = 4;
                $resolutionHours = 24; // 1 day
                break;
            case 'normal':
                $responseHours = 24; // 1 day
                $resolutionHours = 72; // 3 days
                break;
            case 'low':
            default:
                $responseHours = 48; // 2 days
                $resolutionHours = 120; // 5 days
                break;
        }

        return [
            'response_due_at' => $now->copy()->addHours($responseHours),
            'resolution_due_at' => $now->copy()->addHours($resolutionHours),
        ];
    }

    /**
     * Auto-assign a technician to a ticket.
     * Simple Round-Robin or Least Busy logic.
     * 
     * @return int|null User ID of technician
     */
    public function autoAssignTechnician(): ?int
    {
        // Strategy: Least Busy (Fewest open tickets)
        // If multiple have same count, pick random or first.

        $technician = User::where('role', 'technician')
            ->withCount([
                'assignedTickets' => function ($query) {
                    $query->whereIn('status', ['open', 'in_progress', 'pending']);
                }
            ])
            ->orderBy('assigned_tickets_count', 'asc')
            ->first();

        return $technician ? $technician->id : null;
    }
}
