<?php

namespace App\Console\Commands;

use App\Models\Company;
use App\Models\Ticket;
use App\Models\User;
use App\Services\MailboxService;
use Illuminate\Console\Command;
use Illuminate\Support\Str;

/**
 * Role: Simulates incoming emails to test ticket creation logic without requiring an active mail server connection.
 */
class TestEmailImport extends Command
{
    protected $signature = 'tickets:test-mock-email {email} {--name=Test User} {--subject=Support Request} {--body=This is a test body.}';
    protected $description = 'Mock an incoming email to test the MailboxService logic';

    public function handle(MailboxService $mailboxService)
    {
        $email = $this->argument('email');
        $name = $this->option('name');
        $subject = $this->option('subject');
        $body = $this->option('body');

        $this->info("Simulating email from: $email ($name)");

        // We can't easily mock the Webklex Message object because it has many internal dependencies.
        // Instead, we will call the internal protected methods via Reflection or just simulate the logic.
        // For a clean test, let's just use a Reflection helper to call the internal methods of MailboxService.

        $reflection = new \ReflectionClass($mailboxService);

        // 1. Find existing user
        $findExistingUser = $reflection->getMethod('findExistingUser');
        $findExistingUser->setAccessible(true);
        try {
            [$user, $isNewUnknown] = $findExistingUser->invoke($mailboxService, $email, $name);
            if (!$user) {
                $this->error("No account found for email: $email. Ticket creation will be skipped.");
                return;
            }
            $this->info("User identified: {$user->name} (ID: {$user->id}, Is Unknown Company: " . ($isNewUnknown ? 'Yes' : 'No') . ")");
        } catch (\Exception $e) {
            $this->error("Error in findOrCreateUser: " . $e->getMessage());
            $this->error($e->getTraceAsString());
            return;
        }

        // 2. Create Ticket
        // Mocking the MessageID
        $mockMessageId = '<' . Str::random(10) . '@test.com>';

        $createNewTicket = $reflection->getMethod('createNewTicket');
        $createNewTicket->setAccessible(true);

        // We need to semi-mock the Message object for the getMessageId() call
        $mockMessage = new class ($mockMessageId) {
            private $id;
            public function __construct($id)
            {
                $this->id = $id;
            }
            public function getMessageId()
            {
                return $this->id;
            }
            public function hasAttachments()
            {
                return false;
            }
        };

        $createNewTicket->invoke($mailboxService, $user, $subject, $body, $mockMessage, $isNewUnknown);

        $ticket = Ticket::where('email_message_id', $mockMessageId)->first();

        if ($ticket) {
            $this->info("Ticket created successfully: {$ticket->ticket_number}");
            $this->line("Status: {$ticket->status}");
            $this->line("Category: " . ($ticket->category?->name ?? 'N/A'));
            $this->line("Assigned To: " . ($ticket->assignedTo?->name ?? 'Unassigned'));
        } else {
            $this->error("Failed to create ticket.");
        }
    }
}
