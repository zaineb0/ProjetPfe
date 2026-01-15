<?php

use App\Models\User;
use Laravel\Fortify\Features;

test('manager role bypasses two factor challenge', function () {
    if (!Features::canManageTwoFactorAuthentication()) {
        $this->markTestSkipped('Two-factor authentication is not enabled.');
    }

    $user = User::factory()->create([
        'role' => 'manager',
    ]);

    $user->forceFill([
        'two_factor_secret' => encrypt('test-secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['code1', 'code2'])),
        'two_factor_confirmed_at' => now(),
    ])->save();

    // Authenticate the user
    $this->actingAs($user);

    // Check if the model method returns false for manager
    expect($user->hasEnabledTwoFactorAuthentication())->toBeFalse();

    // Simulate login attempt and check if it redirects to 2FA or dashboard
    // Note: Fortify's RedirectIfTwoFactorAuthenticatable middleware uses this method.
    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    // It should redirect to dashboard directly, not to two-factor challenge
    $response->assertRedirect('/dashboard');
});

test('client role does not bypass two factor challenge', function () {
    if (!Features::canManageTwoFactorAuthentication()) {
        $this->markTestSkipped('Two-factor authentication is not enabled.');
    }

    $user = User::factory()->create([
        'role' => 'client',
    ]);

    $user->forceFill([
        'two_factor_secret' => encrypt('test-secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['code1', 'code2'])),
        'two_factor_confirmed_at' => now(),
    ])->save();

    // Check if the model method returns true for client
    expect($user->hasEnabledTwoFactorAuthentication())->toBeTrue();

    $response = $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ]);

    // It should redirect to two-factor challenge
    $response->assertRedirect('/two-factor-challenge');
});
