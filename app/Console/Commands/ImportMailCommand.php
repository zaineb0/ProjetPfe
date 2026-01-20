<?php

namespace App\Console\Commands;

use App\Services\MailboxService;
use Illuminate\Console\Command;

/**
 * Role: Orchestrates the fetching of emails from IMAP and their conversion into support tickets via MailboxService.
 */
class ImportMailCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'tickets:import-mail';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Fetch emails from IMAP and convert them into tickets';

    /**
     * Execute the console command.
     */
    public function handle(MailboxService $mailboxService)
    {
        $this->info('Starting mail import...');

        try {
            $count = $mailboxService->importUnseenEmails();
            $this->info("Successfully imported {$count} emails.");
        } catch (\Exception $e) {
            $this->error("Error importing emails: " . $e->getMessage());
            return Command::FAILURE;
        }

        return Command::SUCCESS;
    }
}
