<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Role: Notifies participants of a ticket conversation when a new public message is posted.
 */
class TicketReplyNotification extends Notification
{
    use Queueable;

    public $ticket;
    public $ticketMessage;

    /**
     * Create a new notification instance.
     */
    public function __construct($ticket, $ticketMessage)
    {
        $this->ticket = $ticket;
        $this->ticketMessage = $ticketMessage;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['database', 'mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        $url = url("/tickets/{$this->ticket->id}");

        return (new MailMessage)
            ->subject("Nouvelle réponse sur le ticket #{$this->ticket->ticket_number}")
            ->line("{$this->ticketMessage->user->name} a répondu à votre ticket.")
            ->line("\"" . str($this->ticketMessage->message)->limit(100) . "\"")
            ->action('Voir le ticket', $url)
            ->line('Merci d\'utiliser notre plateforme de support.');
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'ticket_id' => $this->ticket->id,
            'ticket_number' => $this->ticket->ticket_number,
            'message_id' => $this->ticketMessage->id,
            'user_name' => $this->ticketMessage->user->name,
            'message_preview' => str($this->ticketMessage->message)->limit(50),
        ];
    }
}
