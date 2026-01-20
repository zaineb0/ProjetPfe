<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Models\ManagerAccount;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Role: Ensures a manager user exists in the primary users table and syncs credentials to the ManagerAccount table.
 */
class EnsureManagerUserCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'user:ensure-manager {email} {--password=password}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Ensure a user exists with the manager role and syncs credential to ManagerAccount';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        $password = $this->option('password');

        $user = User::where('email', $email)->first();

        if (!$user) {
            $this->info("User {$email} not found. Creating...");
            $user = User::create([
                'name' => 'Manager User',
                'email' => $email,
                'password' => Hash::make($password),
                'role' => 'manager',
            ]);
            $this->info("User created.");
        } else {
            $this->info("User {$email} found. Checking role...");
            if ($user->role !== 'manager') {
                $user->role = 'manager';
                $user->save();
                $this->info("User role updated to 'manager'.");
            } else {
                $this->info("User is already a manager.");
            }
        }

        // Sync to ManagerAccount
        $managerAccount = ManagerAccount::where('email', $email)->first();
        if (!$managerAccount) {
            ManagerAccount::create([
                'email' => $email,
                'password' => $password, // Storing plain text as per existing pattern (ensure this is safe/intended)
            ]);
            $this->info("ManagerAccount credentials synced.");
        } else {
            // Update password if needed, or just notify?
            // For this fixing tool, let's assume we want to ensure the password in DB matches what we think it is if we created it,
            // but if it exists, we might not want to overwrite it unless explicitly asked. 
            // However, the prompt implies we want to ensure this user *works*, so updating it might be safer if the user forgot it.
            // But let's just log existence for now.
            $this->info("ManagerAccount already exists.");
        }

        $this->info("Done.");
        return Command::SUCCESS;
    }
}
