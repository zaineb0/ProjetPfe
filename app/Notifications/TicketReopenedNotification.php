<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Role: Alerts staff when a previously resolved ticket is reopened by a client.
 */
class TicketReopenedNotification extends Notification
{
    use Queueable;

    public $ticket;
    public $reopenCount;

    public function __construct($ticket)
    {
        $this->ticket = $ticket;
        $this->reopenCount = $ticket->reopen_count;
    }

    public function via(object $notifiable): array
    {
        return ['mail', 'database']; // Also store in DB for dashboard alerts
    }

    public function toMail(object $notifiable): MailMessage
    {
        $message = (new MailMessage)
            ->subject("Ticket Reopened: #{$this->ticket->ticket_number}")
            ->greeting("Hello {$notifiable->name},")
            ->line("Ticket #{$this->ticket->ticket_number} has been reopened by the client.")
            ->line("Reason: Client reported the issue is not resolved.")
            ->action('View Ticket', route('tickets.show', $this->ticket->id));

        if ($this->reopenCount > 3) {
            $message->line("⚠️ ALERT: This ticket has been reopened {$this->reopenCount} times. Immediate attention required.");
            $message->priority(1); // High priority
        }

        return $message;
    }

    public function toArray(object $notifiable): array
    {
        return [
            'title' => "Ticket #{$this->ticket->ticket_number} Reopened",
            'message' => "Reopen count: {$this->reopenCount}",
            'ticket_id' => $this->ticket->id,
            'link' => route('tickets.show', $this->ticket->id),
        ];
    }


}
