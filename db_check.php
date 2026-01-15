<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use Illuminate\Support\Facades\DB;

$output = '';

$output .= "\n========== USERS TABLE ==========\n";
$users = DB::table('users')->select('id', 'name', 'email', 'role', 'created_at')->orderBy('id')->get();
foreach ($users as $user) {
    $output .= sprintf(
        "ID: %d | Email: %s | Role: %s | Name: %s\n",
        $user->id,
        $user->email,
        $user->role,
        $user->name
    );
}
$output .= "Total: " . $users->count() . " users\n";

$output .= "\n========== MANAGER_ACCOUNTS TABLE ==========\n";
$accounts = DB::table('manager_accounts')->select('id', 'email', 'password', 'created_at')->orderBy('id')->get();
foreach ($accounts as $account) {
    $output .= sprintf(
        "ID: %d | Email: %s | Password: %s\n",
        $account->id,
        $account->email,
        $account->password
    );
}
$output .= "Total: " . $accounts->count() . " accounts\n";

$output .= "\n========== SEARCH: hadj.mouine10@gmail.com ==========\n";
$hadjUser = DB::table('users')->where('email', 'hadj.mouine10@gmail.com')->first();
$hadjAccount = DB::table('manager_accounts')->where('email', 'hadj.mouine10@gmail.com')->first();

if ($hadjUser) {
    $output .= "FOUND in users: ID={$hadjUser->id}, Role={$hadjUser->role}\n";
} else {
    $output .= "NOT FOUND in users table\n";
}

if ($hadjAccount) {
    $output .= "FOUND in manager_accounts: ID={$hadjAccount->id}, Password={$hadjAccount->password}\n";
} else {
    $output .= "NOT FOUND in manager_accounts table\n";
}

$output .= "\n";

file_put_contents(__DIR__ . '/database_report.txt', $output);
echo "Report saved to database_report.txt\n";
