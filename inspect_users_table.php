<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use Illuminate\Support\Facades\Schema;

$columns = Schema::getColumnListing('users');
print_r($columns);

$users = \App\Models\User::all();
foreach ($users as $user) {
    echo "ID: " . $user->id . " | Email: " . $user->email . "\n";
    // echo attributes that look like code
    foreach ($user->getAttributes() as $key => $value) {
        if (strpos($key, 'code') !== false || strpos($key, '2fa') !== false || strpos($key, 'otp') !== false) {
            echo "  $key: $value\n";
        }
    }
}
