<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Hash;

echo "Starting password reset for all users...\n";

$count = 0;
User::chunk(100, function ($users) use (&$count) {
    foreach ($users as $user) {
        $user->password = Hash::make('password');
        $user->save();
        $count++;
        echo "Reset password for: {$user->email}\n";
    }
});

echo "Done. Reset $count passwords to 'password'.\n";
