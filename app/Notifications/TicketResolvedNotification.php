<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Role: Notifies clients when their support ticket has been marked as resolved by a technician.
 */
class TicketResolvedNotification extends Notification
{
    use Queueable;

    public $ticket;

    /**
     * Create a new notification instance.
     */
    public function __construct($ticket)
    {
        $this->ticket = $ticket;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $ticket = $this->ticket;
        $urlConfirm = route('tickets.confirm-resolution', $ticket->id);
        $urlReopen = route('tickets.reopen', $ticket->id);

        return (new MailMessage)
            ->subject("Ticket Resolved: #{$ticket->ticket_number}")
            ->greeting("Hello {$notifiable->name},")
            ->line("Your ticket #{$ticket->ticket_number} \"{$ticket->subject}\" has been marked as resolved by our technical team.")
            ->line("Please confirm if the issue is fixed.")
            ->action('✅ Yes, Issue Fixed', $urlConfirm)
            ->line('If the issue still persists, you can reopen the ticket below:')
            ->action('❌ No, Still Not Resolved', $urlReopen)
            ->line('If we do not hear from you within 72 hours, the ticket will be closed automatically.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
