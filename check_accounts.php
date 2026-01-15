<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

echo "\n=== ALL USERS IN DATABASE ===\n\n";

$users = \App\Models\User::orderBy('created_at', 'desc')->get();

if ($users->isEmpty()) {
    echo "No users found.\n\n";
} else {
    foreach ($users as $user) {
        echo "ID: {$user->id}\n";
        echo "Name: {$user->name}\n";
        echo "Email: {$user->email}\n";
        echo "Role: {$user->role}\n";
        echo "Created: {$user->created_at}\n";
        echo str_repeat('-', 70) . "\n";
    }
    echo "\nTotal Users: " . $users->count() . "\n\n";
}

echo "\n=== ALL MANAGER ACCOUNTS ===\n\n";

$accounts = \App\Models\ManagerAccount::orderBy('created_at', 'desc')->get();

if ($accounts->isEmpty()) {
    echo "No manager accounts found.\n\n";
} else {
    foreach ($accounts as $account) {
        echo "ID: {$account->id}\n";
        echo "Email: {$account->email}\n";
        echo "Password: {$account->password}\n";
        echo "Created: {$account->created_at}\n";
        echo str_repeat('-', 70) . "\n";
    }
    echo "\nTotal Manager Accounts: " . $accounts->count() . "\n\n";
}

echo "\n=== SEARCHING FOR hadj.mouine10@gmail.com ===\n\n";

$hadjUser = \App\Models\User::where('email', 'hadj.mouine10@gmail.com')->first();
if ($hadjUser) {
    echo "Found in Users table:\n";
    echo "ID: {$hadjUser->id}\n";
    echo "Name: {$hadjUser->name}\n";
    echo "Email: {$hadjUser->email}\n";
    echo "Role: {$hadjUser->role}\n";
    echo "Created: {$hadjUser->created_at}\n\n";
} else {
    echo "NOT FOUND in Users table\n\n";
}

$hadjAccount = \App\Models\ManagerAccount::where('email', 'hadj.mouine10@gmail.com')->first();
if ($hadjAccount) {
    echo "Found in ManagerAccount table:\n";
    echo "ID: {$hadjAccount->id}\n";
    echo "Email: {$hadjAccount->email}\n";
    echo "Password: {$hadjAccount->password}\n";
    echo "Created: {$hadjAccount->created_at}\n\n";
} else {
    echo "NOT FOUND in ManagerAccount table\n\n";
}
