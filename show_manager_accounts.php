<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "\n=== Manager Accounts ===\n\n";

$accounts = \App\Models\ManagerAccount::orderBy('created_at', 'desc')->get();

if ($accounts->isEmpty()) {
    echo "No accounts found yet.\n";
    echo "Create a new user account to see it appear here.\n\n";
} else {
    foreach ($accounts as $account) {
        echo "ID: {$account->id}\n";
        echo "Email: {$account->email}\n";
        echo "Password: {$account->password}\n";
        echo "Created: {$account->created_at}\n";
        echo str_repeat('-', 50) . "\n";
    }
    echo "\nTotal: " . $accounts->count() . " account(s)\n\n";
}
