<?php

require __DIR__ . '/vendor/autoload.php';

$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make('Illuminate\Contracts\Console\Kernel')->bootstrap();

use App\Models\User;
use App\Models\ManagerAccount;
use Illuminate\Support\Facades\Hash;

echo "\n=== Create New Account ===\n\n";

// Configuration - EDIT THESE VALUES
$email = 'hadj.mouine10@gmail.com';
$password = 'password';  // Change this to your desired password
$name = 'Hadj Mouine';
$role = 'manager';  // Options: 'manager', 'technician', 'client'

echo "Creating account with:\n";
echo "Email: $email\n";
echo "Name: $name\n";
echo "Role: $role\n";
echo "Password: $password\n\n";

// Check if user already exists
$existingUser = User::where('email', $email)->first();
if ($existingUser) {
    echo "❌ ERROR: User with email $email already exists!\n";
    echo "Existing user details:\n";
    echo "  ID: {$existingUser->id}\n";
    echo "  Name: {$existingUser->name}\n";
    echo "  Role: {$existingUser->role}\n\n";
    exit(1);
}

try {
    // Create user
    $user = User::create([
        'name' => $name,
        'email' => $email,
        'role' => $role,
        'password' => Hash::make($password),
        'email_verified_at' => now(),
    ]);

    echo "✅ User created successfully!\n";
    echo "  ID: {$user->id}\n";
    echo "  Email: {$user->email}\n";
    echo "  Role: {$user->role}\n\n";

    // Create manager account entry
    $account = ManagerAccount::create([
        'email' => $email,
        'password' => $password,  // Plain text as per your system design
    ]);

    echo "✅ Manager account entry created!\n";
    echo "  ID: {$account->id}\n";
    echo "  Email: {$account->email}\n\n";

    echo "🎉 Account creation complete!\n";
    echo "You can now log in with:\n";
    echo "  Email: $email\n";
    echo "  Password: $password\n\n";

} catch (\Exception $e) {
    echo "❌ ERROR: " . $e->getMessage() . "\n\n";
    exit(1);
}
