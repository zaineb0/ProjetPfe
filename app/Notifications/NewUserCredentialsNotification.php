<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Role: Delivers automatically generated login credentials to users created through the email import process.
 */
class NewUserCredentialsNotification extends Notification
{

    protected $password;

    /**
     * Create a new notification instance.
     */
    public function __construct(string $password)
    {
        $this->password = $password;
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
        return (new MailMessage)
            ->subject('Welcome to Support Portal - Your Account Credentials')
            ->greeting('Hello ' . $notifiable->name . '!')
            ->line('An account has been automatically created for you because you sent a support ticket.')
            ->line('You can log in to view the status of your ticket and communicate with our team.')
            ->line('Here are your login credentials:')
            ->line('Email: ' . $notifiable->email)
            ->line('Password: ' . $this->password) // Send the plain text password one time
            ->action('Log In Now', url('/login'))
            ->line('We recommend changing your password after your first login.')
            ->line('Thank you!');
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
