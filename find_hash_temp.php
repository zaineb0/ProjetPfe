<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

$hash = '$2y$12$iTctrN1nozJcsGpTiPfJ8edvqoumA0oz1nBDKsNNNiH0lPYt8xXmO';
$user = \App\Models\User::where('password', $hash)->first();

if ($user) {
    echo "This hash belongs to: " . $user->email . "\n";
} else {
    echo "No user found with this exact hash.\n";
}
