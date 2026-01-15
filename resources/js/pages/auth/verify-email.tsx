// Components
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from '@/components/ui/input-otp';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AuthLayout from '@/layouts/auth-layout';
import { logout } from '@/routes';
import { Head, useForm } from '@inertiajs/react';
import { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        code: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        console.log('Submitting verification code:', data.code);
        post('/email/verify-code', {
            onBefore: () => console.log('Sending request...'),
            onSuccess: () => console.log('Request successful!'),
            onError: (err) => console.error('Request failed:', err),
        });
    };

    const resendVerification = () => {
        post('/email/verification-notification');
    };

    return (
        <AuthLayout
            title="Verify email"
            description="Please enter the 6-digit verification code sent to your email address."
        >
            <Head title="Email verification" />

            {status === 'verification-link-sent' && (
                <div className="mb-4 text-center text-sm font-medium text-green-600">
                    A new verification code has been sent to the email address
                    you provided during registration.
                </div>
            )}

            <form onSubmit={submit} className="space-y-6">
                <div className="flex flex-col items-center justify-center space-y-2">
                    <Label htmlFor="code" className="sr-only">
                        Verification Code
                    </Label>
                    <InputOTP
                        id="code"
                        maxLength={6}
                        value={data.code}
                        onChange={(value) => setData('code', value)}
                    >
                        <InputOTPGroup>
                            <InputOTPSlot index={0} />
                            <InputOTPSlot index={1} />
                            <InputOTPSlot index={2} />
                            <InputOTPSlot index={3} />
                            <InputOTPSlot index={4} />
                            <InputOTPSlot index={5} />
                        </InputOTPGroup>
                    </InputOTP>
                    <InputError message={errors.code} className="mt-2" />
                </div>

                <div className="flex flex-col items-center space-y-4">
                    <Button
                        type="submit"
                        disabled={processing}
                        className="w-full"
                    >
                        {processing && <Spinner className="mr-2" />}
                        Verify Email
                    </Button>

                    <div className="text-sm text-muted-foreground">
                        Didn't receive the code?{' '}
                        <button
                            type="button"
                            onClick={resendVerification}
                            className="text-primary hover:underline focus:outline-none"
                            disabled={processing}
                        >
                            Resend
                        </button>
                    </div>

                    <TextLink
                        href={logout().url}
                        method="post"
                        as="button"
                        className="mx-auto block text-sm"
                    >
                        Log out
                    </TextLink>
                </div>
            </form>
        </AuthLayout>
    );
}
