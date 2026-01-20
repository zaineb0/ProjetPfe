<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

/**
 * Role: Manages the email verification process using 6-digit codes sent to users.
 */
class CodeVerificationController extends Controller
{
    public function verify(Request $request)
    {
        \Illuminate\Support\Facades\Log::info('Verify code request received', ['user_id' => auth()->id(), 'code' => $request->code]);
        $request->validate([
            'code' => ['required', 'string', 'size:6'],
        ]);

        $user = auth()->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended(config('fortify.home'));
        }

        if ($user->verification_code !== $request->code) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'code' => ['The verification code is invalid.'],
            ]);
        }

        if ($user->verification_code_expires_at && $user->verification_code_expires_at->isPast()) {
            throw \Illuminate\Validation\ValidationException::withMessages([
                'code' => ['The verification code has expired. Please request a new one.'],
            ]);
        }

        if ($user->markEmailAsVerified()) {
            event(new \Illuminate\Auth\Events\Verified($user));
        }

        // Clear the code
        $user->forceFill([
            'verification_code' => null,
            'verification_code_expires_at' => null,
        ])->save();

        auth()->logout();

        return redirect()->route('login')->with('status', 'Your email has been verified. Please log in.');
    }

    public function resend(Request $request)
    {
        $user = auth()->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->intended(config('fortify.home'));
        }

        $user->sendEmailVerificationNotification();

        return back()->with('status', 'verification-link-sent');
    }
}
