import { useState } from 'react';
import { Head, Form, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { store } from '@/routes/login';
// import { register } from '@/routes';
import { request } from '@/routes/password';
import { FaEye, FaEyeSlash } from 'react-icons/fa6';
import Image from '@/assets/image.png';
import Logo from '@/assets/logoultrasoft.png';
import './auth.css';

interface LoginProps {
    status?: string;
    canResetPassword: boolean;
    canRegister: boolean;
}

export default function Login({ status, canResetPassword, canRegister }: LoginProps) {
    const [showPassword, setShowPassword] = useState(false);

    return (
        <div className="auth-main">
            <Head title="Log in" />

            <div className="auth-left">
                <img src={Image} alt="Login Background" />
            </div>

            <div className="auth-right">
                <div className="auth-right-container">
                    <div className="auth-logo">
                        <img src={Logo} alt="Ultrasoft Logo" />
                    </div>

                    <div className="auth-center">
                        <h2>Welcome Back!</h2>
                        <p>Please enter your credentials to continue</p>

                        {status && (
                            <div className="text-green-600">
                                {status}
                            </div>
                        )}

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password']}
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="login-form-content">
                                        <div className="input-group">
                                            <input
                                                type="email"
                                                name="email"
                                                placeholder="Email address"
                                                required
                                                autoFocus
                                                autoComplete="email"
                                            />
                                            <InputError message={errors.email} className="mt-1" />
                                        </div>

                                        <div className="input-group">
                                            <div className="pass-input-div">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    placeholder="Password"
                                                    required
                                                    autoComplete="current-password"
                                                />
                                                {showPassword ? (
                                                    <FaEyeSlash
                                                        onClick={() => setShowPassword(false)}
                                                        aria-label="Hide password"
                                                    />
                                                ) : (
                                                    <FaEye
                                                        onClick={() => setShowPassword(true)}
                                                        aria-label="Show password"
                                                    />
                                                )}
                                            </div>
                                            <InputError message={errors.password} className="mt-1" />
                                        </div>

                                        <div className="auth-center-options">
                                            <div className="remember-div">
                                                <input
                                                    type="checkbox"
                                                    name="remember"
                                                    id="remember-checkbox"
                                                />
                                                <label htmlFor="remember-checkbox">
                                                    Remember me
                                                </label>
                                            </div>
                                            {canResetPassword && (
                                                <Link href={request().url} className="forgot-pass-link">
                                                    Forgot password?
                                                </Link>
                                            )}
                                        </div>

                                        <div className="auth-center-buttons">
                                            <button
                                                type="submit"
                                                className="btn-login"
                                                disabled={processing}
                                            >
                                                {processing ? 'Signing In...' : 'Sign In'}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>

                    {/* Registration is disabled
                    {canRegister && (
                        <p className="auth-bottom-p">
                            Don't have an account? <Link href={register().url}>Create Account</Link>
                        </p>
                    )}
                    */}
                </div>
            </div>
        </div>
    );
}

