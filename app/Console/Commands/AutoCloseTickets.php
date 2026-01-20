<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

/**
 * Role: Automatically closes tickets that have remained in 'resolved' status for over 72 hours.
 */
class AutoCloseTickets extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tickets:auto-close';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Auto-close resolved tickets after 72 hours of inactivity.';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $cutoff = now()->subHours(72);

        $tickets = \App\Models\Ticket::where('status', 'resolved')
            ->where('resolved_at', '<=', $cutoff)
            ->get();

        $count = 0;
        foreach ($tickets as $ticket) {
            $ticket->update([
                'status' => 'closed',
                'closed_at' => now(),
            ]);

            // Optionally notify user: Ticket auto-closed
            // $ticket->user->notify(...); 

            $count++;
        }

        $this->info("Auto-closed {$count} tickets.");
    }
}
