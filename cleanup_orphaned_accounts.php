<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\ManagerAccount;
use App\Models\User;

echo "\n=== Cleaning Up Orphaned Manager Accounts ===\n\n";

// Find all manager accounts that don't have a corresponding user
$orphanedAccounts = ManagerAccount::whereDoesntHave('user')->get();

if ($orphanedAccounts->isEmpty()) {
    echo "✅ No orphaned accounts found. Database is clean!\n\n";
} else {
    echo "Found {$orphanedAccounts->count()} orphaned account(s):\n\n";

    foreach ($orphanedAccounts as $account) {
        echo "  - ID: {$account->id} | Email: {$account->email}\n";
    }

    echo "\nDeleting orphaned accounts...\n";

    $deleted = ManagerAccount::whereDoesntHave('user')->delete();

    echo "✅ Deleted {$deleted} orphaned account(s)\n\n";
}

echo "=== Current State ===\n\n";
echo "Users: " . User::count() . "\n";
echo "Manager Accounts: " . ManagerAccount::count() . "\n";
echo "Orphaned Accounts: " . ManagerAccount::whereDoesntHave('user')->count() . "\n\n";
