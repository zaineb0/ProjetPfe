<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

/**
 * Role: Validates and creates a new user account, ensuring credentials are also stored in the ManagerAccount table.
 */
class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        // CRITICAL: Self-registration is completely disabled
        // Only managers can create client accounts through the admin panel
        throw new \Exception(
            'Self-registration is disabled. Please contact your system administrator to create an account.'
        );

        // The code below is intentionally unreachable as a defensive measure
        // against accidental re-enabling of registration

        /*
        Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            'password' => $this->passwordRules(),
        ])->validate();

        $user = User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
        ]);

        // Log credentials for manager in plain text
        \App\Models\ManagerAccount::create([
            'email' => $input['email'],
            'password' => $input['password'],
        ]);

        return $user;
        */
    }
}
