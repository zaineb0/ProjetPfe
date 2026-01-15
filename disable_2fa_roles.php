<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;

echo "Disabling 2FA for Admins and Technicians...\n";

$roles = ['admin', 'technician'];
$users = User::whereIn('role', $roles)->whereNotNull('two_factor_secret')->get();

if ($users->isEmpty()) {
    echo "No Admins or Technicians have 2FA enabled.\n";
} else {
    foreach ($users as $user) {
        $user->forceFill([
            'two_factor_secret' => null,
            'two_factor_recovery_codes' => null,
            'two_factor_confirmed_at' => null,
        ])->save();
        echo "Disabled 2FA for: {$user->email} ({$user->role})\n";
    }
}
echo "Done.\n";
