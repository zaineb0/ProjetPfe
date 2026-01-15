import { useState } from 'react';
import { Head, Form, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { login } from '@/routes';
import { store } from '@/routes/register';
import { FaEye, FaEyeSlash } from 'react-icons/fa6';
import Image from '@/assets/image.png';
import Logo from '@/assets/logoultrasoft.png';
import './auth.css';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    return (
        <div className="auth-main">
            <Head title="Register" />

            <div className="auth-left">
                <img src={Image} alt="Register Background" />
            </div>

            <div className="auth-right">
                <div className="auth-right-container">
                    <div className="auth-logo">
                        <img src={Logo} alt="Ultrasoft Logo" />
                    </div>

                    <div className="auth-center">
                        <h2>Join Ultrasoft</h2>
                        <p>Create your account and start managing tickets efficiently</p>

                        <Form
                            {...store.form()}
                            resetOnSuccess={['password', 'password_confirmation']}
                        >
                            {({ processing, errors }) => (
                                <>
                                    <div className="login-form-content">
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                name="name"
                                                placeholder="Full Name"
                                                required
                                                autoFocus
                                            />
                                            <InputError message={errors.name} className="mt-1" />
                                        </div>

                                        <div className="input-group">
                                            <input
                                                type="email"
                                                name="email"
                                                placeholder="Email address"
                                                required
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
                                                    autoComplete="new-password"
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

                                        <div className="input-group">
                                            <div className="pass-input-div">
                                                <input
                                                    type={showConfirmPassword ? "text" : "password"}
                                                    name="password_confirmation"
                                                    placeholder="Confirm Password"
                                                    required
                                                    autoComplete="new-password"
                                                />
                                                {showConfirmPassword ? (
                                                    <FaEyeSlash
                                                        onClick={() => setShowConfirmPassword(false)}
                                                        aria-label="Hide password"
                                                    />
                                                ) : (
                                                    <FaEye
                                                        onClick={() => setShowConfirmPassword(true)}
                                                        aria-label="Show password"
                                                    />
                                                )}
                                            </div>
                                            <InputError message={errors.password_confirmation} className="mt-1" />
                                        </div>

                                        <div className="auth-center-buttons">
                                            <button
                                                type="submit"
                                                className="btn-login"
                                                disabled={processing}
                                            >
                                                {processing ? 'Creating Account...' : 'Create Account'}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </Form>
                    </div>

                    <p className="auth-bottom-p">
                        Already have an account? <Link href={login().url}>Sign In</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
