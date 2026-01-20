<?php

namespace App\Services;

use App\Models\Attachment;
use App\Models\Company;
use App\Models\Ticket;
use App\Models\TicketMessage;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Webklex\IMAP\Facades\Client;
use Webklex\PHPIMAP\Message;

/**
 * Role: Manages the lifecycle of email-to-ticket conversion, including IMAP fetching and reply association.
 */
class MailboxService
{
    public function __construct()
    {
        //
    }

    /**
     * Connect to IMAP and process unseen emails.
     *
     * @return int Number of emails processed
     */
    public function importUnseenEmails(): int
    {
        ini_set('memory_limit', '512M');
        try {
            /** @var \Webklex\PHPIMAP\Client $client */
            $client = Client::account('default');
            $client->connect();

            /** @var \Webklex\PHPIMAP\Folder $folder */
            $folder = $client->getFolder('INBOX');

            // Fetch unseen messages
            $messages = $folder->query()->unseen()->get();
            $count = 0;

            /** @var Message $message */
            foreach ($messages as $message) {
                // Check if already imported
                if (Ticket::where('email_message_id', $message->getMessageId())->exists()) {
                    Log::info("Email ID {$message->getMessageId()} already imported. Skipping.");
                    $message->setFlag(['Seen']);
                    continue;
                }

                DB::beginTransaction();
                try {
                    $this->convertEmailToTicket($message);
                    $message->setFlag(['Seen']);
                    $count++;
                    DB::commit();
                } catch (\Exception $e) {
                    DB::rollBack();
                    Log::error("Failed to process email ID {$message->getMessageId()}: " . $e->getMessage());
                }
            }

            return $count;

        } catch (\Exception $e) {
            Log::error("MailboxService Error: " . $e->getMessage());
            return 0;
        }
    }

    /**
     * Convert a single email message to a Ticket or TicketMessage.
     */
    protected function convertEmailToTicket($message)
    {
        $subject = (string) $message->getSubject();
        // Decode MIME header if needed
        if (str_contains($subject, '=?')) {
            $subject = iconv_mime_decode($subject, ICONV_MIME_DECODE_CONTINUE_ON_ERROR, 'UTF-8');
        }

        $from = $message->getFrom()[0];
        $email = strtolower(trim($from->mail));
        $personalRaw = $from->personal ?? $email;
        $name = (string) $personalRaw;
        if (str_contains($name, '=?')) {
            $name = iconv_mime_decode($name, ICONV_MIME_DECODE_CONTINUE_ON_ERROR, 'UTF-8');
        }
        $textBody = $message->getTextBody();
        $htmlBody = $message->getHTMLBody();
        $body = $textBody ?: ($htmlBody ? strip_tags($htmlBody) : 'No Content');

        // 1. Identify User & Company
        [$user, $isNewUnknown] = $this->findOrCreateUser($email, $name);

        // 2. Check if this is a reply to an existing ticket
        $ticketNumber = $this->extractTicketNumber($subject);

        if ($ticketNumber && $ticket = Ticket::where('ticket_number', $ticketNumber)->first()) {
            $this->addMessageToTicket($ticket, $user, $body, $message);
        } else {
            // Create New Ticket
            $this->createNewTicket($user, $subject, $body, $message, $isNewUnknown);
        }
    }

    protected function findOrCreateUser(string $email, string $name): array
    {
        $user = User::where('email', strtolower($email))->first();
        $isNewUnknown = false;

        if (!$user) {
            // Check domain for company association
            $domain = substr(strrchr($email, "@"), 1);
            $company = Company::where('email_domain', $domain)->first();

            // Generate random password for email-created users
            $randomPassword = Str::random(8);

            $user = User::create([
                'name' => $name,
                'email' => $email,
                'password' => bcrypt($randomPassword),
                'company_id' => $company?->id,
                'role' => 'client',
            ]);

            // Log credentials for manager in plain text
            \App\Models\ManagerAccount::create([
                'email' => $email,
                'password' => $randomPassword,
            ]);

            // Notify the new user with their credentials
            try {
                $user->notify(new \App\Notifications\NewUserCredentialsNotification($randomPassword));
            } catch (\Exception $e) {
                Log::error("Failed to send welcome email to $email: " . $e->getMessage());
            }

            if (!$company) {
                $isNewUnknown = true;
            }
        } elseif (!$user->company_id) {
            $isNewUnknown = true;
        }

        return [$user, $isNewUnknown];
    }

    protected function extractTicketNumber(string $subject): ?string
    {
        if (preg_match('/(TK-\d{4}-\d{4,})/', $subject, $matches)) {
            return $matches[1];
        }
        return null;
    }

    protected function createNewTicket(User $user, string $subject, string $body, $message, bool $isNewUnknown = false)
    {
        $priority = 'normal';
        $slaRule = \App\Models\SlaRule::where('priority', $priority)->first();

        $responseDue = $slaRule ? now()->addHours($slaRule->response_time_hours) : now()->addHours(24);
        $resolutionDue = $slaRule ? now()->addHours($slaRule->resolution_time_hours) : now()->addHours(72);

        // Auto-assign to technician with least active tickets (round-robin)
        $technician = User::where('role', 'technician')
            ->where('is_active', true) // Only active technicians
            ->withCount([
                'assignedTickets' => function ($query) {
                    $query->whereNotIn('status', ['resolved', 'closed']);
                }
            ])
            ->orderBy('assigned_tickets_count', 'asc')
            ->first();

        $ticketStatus = $technician ? 'in_progress' : 'open';

        $ticket = Ticket::create([
            'ticket_number' => $this->generateTicketNumber(),
            'user_id' => $user->id,
            'company_id' => $user->company_id,
            'category_id' => 1, // Default category
            'status' => $ticketStatus,
            'priority' => $priority,
            'subject' => $subject,
            'description' => $body,
            'email_message_id' => $message->getMessageId(),
            'assigned_to' => $technician?->id,
            'response_due_at' => $responseDue,
            'resolution_due_at' => $resolutionDue,
        ]);

        $this->processAttachments($message, $ticket);

        // Notify
        if ($technician) {
            try {
                $technician->notify(new \App\Notifications\NewTicketNotification($ticket));
            } catch (\Exception $e) {
                Log::error("Failed to notify technician via email: " . $e->getMessage());
            }
        }

        Log::info("Ticket Created: {$ticket->ticket_number} from {$user->email} (Status: {$ticketStatus}, Assigned: " . ($technician ? $technician->name : 'None') . ")");
    }

    protected function addMessageToTicket(Ticket $ticket, User $user, string $body, $message)
    {
        $ticketMessage = TicketMessage::create([
            'ticket_id' => $ticket->id,
            'user_id' => $user->id,
            'message' => $body,
            'is_internal' => false,
            'is_from_email' => true,
        ]);

        if ($ticket->status === 'closed' || $ticket->status === 'resolved') {
            $ticket->update(['status' => 'open']);
        }

        $this->processAttachments($message, $ticketMessage);

        Log::info("New reply to ticket {$ticket->ticket_number} from {$user->email}");
    }

    protected function processAttachments($message, $relatedModel)
    {
        if ($message->hasAttachments()) {
            foreach ($message->getAttachments() as $attachment) {
                // $attachment is Webklex\PHPIMAP\Attachment
                $filename = $attachment->getName();
                $mime = $attachment->getMimeType();
                $size = $attachment->getSize();

                // Save to storage
                $path = 'attachments/' . Str::random(40) . '_' . $filename;

                \Illuminate\Support\Facades\Storage::disk('public')->put($path, $attachment->getContent());

                Attachment::create([
                    'attachable_type' => get_class($relatedModel),
                    'attachable_id' => $relatedModel->id,
                    'filename' => $filename,
                    'original_filename' => $filename,
                    'path' => $path,
                    'mime_type' => $mime,
                    'size' => $size ?? 0,
                    'uploaded_by' => $relatedModel instanceof Ticket ? $relatedModel->user_id : $relatedModel->user_id, // simplified
                ]);
            }
        }
    }

    protected function generateTicketNumber(): string
    {
        // Simple generation: TK-YYYY-SEQUENCE
        // Real world: check DB for last one + 1
        $prefix = 'TK-' . date('Y') . '-';
        $lastTicket = Ticket::where('ticket_number', 'like', "$prefix%")->orderBy('id', 'desc')->first();

        if ($lastTicket) {
            $lastNumber = intval(substr($lastTicket->ticket_number, strlen($prefix)));
            $newNumber = $lastNumber + 1;
        } else {
            $newNumber = 1;
        }

        return $prefix . str_pad($newNumber, 4, '0', STR_PAD_LEFT);
    }
}
