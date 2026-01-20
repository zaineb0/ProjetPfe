<?php

namespace App\Http\Controllers;

use App\Models\ManagerAccount;
use Inertia\Inertia;

/**
 * Role: Displays and manages specialized user account credentials for synchronization across systems.
 */
class UserManagementController extends Controller
{
    /**
     * Display a listing of all user credentials.
     */
    public function index()
    {
        // Only show accounts that have a corresponding user
        // This filters out orphaned manager_accounts entries
        $accounts = ManagerAccount::whereHas('user')
            ->with('user:id,name,email,role,created_at')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($account) {
                return [
                    'id' => $account->id,
                    'email' => $account->email,
                    'password' => $account->password,
                    'created_at' => $account->created_at,
                    'user_name' => $account->user->name ?? 'N/A',
                    'user_role' => $account->user->role ?? 'N/A',
                ];
            });

        return Inertia::render('Manager/UserManagement', [
            'accounts' => $accounts,
        ]);
    }
}
