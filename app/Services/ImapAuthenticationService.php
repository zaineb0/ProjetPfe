<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Webklex\IMAP\Facades\Client;

/**
 * Role: Provides authentication logic by verifying user credentials against external IMAP mail servers.
 */
class ImapAuthenticationService
{
    /**
     * Attempt to authenticate using IMAP.
     *
     * @param string $email
     * @param string $password
     * @return \App\Models\User|null
     */
    public function attempt(string $email, string $password): ?User
    {
        // 1. Parse Domain
        $parts = explode('@', $email);
        if (count($parts) !== 2) {
            return null;
        }
        $domain = $parts[1];

        // 2. Guess Hosts
        $hosts = [
            'imap.' . $domain,
            'mail.' . $domain,
            // Common providers overrides
        ];

        if ($domain === 'gmail.com') {
            $hosts = ['imap.gmail.com'];
        } elseif ($domain === 'outlook.com' || $domain === 'hotmail.com') {
            $hosts = ['outlook.office365.com'];
        }

        // 3. Try Connecting
        foreach ($hosts as $host) {
            if ($this->tryConnect($host, $email, $password)) {
                return $this->handleSuccess($email, $password);
            }
        }

        return null;
    }

    protected function tryConnect($host, $email, $password): bool
    {
        try {
            $config = [
                'host' => $host,
                'port' => 993,
                'encryption' => 'ssl',
                'validate_cert' => false,
                'username' => $email,
                'password' => $password,
                'protocol' => 'imap'
            ];

            $client = Client::make($config);
            $client->connect();

            // If we are here, auth success
            // Disconnect immediately
            // $client->disconnect(); // Client might not have disconnect method available on facade instance directly or interface differs.
            // But if connect() didn't throw, it's valid.

            return true;

        } catch (\Exception $e) {
            // Log::info("IMAP Auth failed for $host: " . $e->getMessage());
            return false;
        }
    }

    protected function handleSuccess($email, $password)
    {
        $user = User::where('email', $email)->first();

        if ($user) {
            // IMAP login proves email access, so mark as verified if not already
            if (!$user->hasVerifiedEmail()) {
                $user->email_verified_at = now();
                $user->save();
            }
            return $user;
        }

        // Option: Auto-register user?
        // For now, return null if user doesn't exist in our system.
        return null;
    }
}
