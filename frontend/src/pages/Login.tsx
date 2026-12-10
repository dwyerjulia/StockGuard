import { useState } from 'react';
import type { FormEvent } from 'react';

import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

import '../styles/login.css';

function Login() {
    const { user, login, authError } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    if (user) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (submitting) {
            return;
        }

        setError('');
        setSubmitting(true);

        try {
            await login(email, password);
        } catch (error) {
            if (error instanceof Error) {
                setError(error.message);
            } else {
                setError('Unable to log in');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <main className="login-page">
            <div className="login-brand">
                <div className="login-brand-content">
                    <span className="login-brand-label">
                        INVENTORY PROTECTION SYSTEM
                    </span>

                    <h1>StockGuard POS</h1>

                    <h2>Protect every sale.</h2>

                    <p>
                        A smarter point-of-sale system designed
                        to prevent overselling, protect inventory
                        accuracy and support retail employees.
                    </p>

                    <div className="login-features">
                        <span>✓ Real-time inventory validation</span>
                        <span>✓ Overselling prevention</span>
                        <span>✓ Employee and manager permissions</span>
                        <span>✓ Inventory accountability</span>
                    </div>
                </div>
            </div>

            <div className="login-form-section">
                <div className="login-card">
                    <span className="login-welcome">
                        WELCOME BACK
                    </span>

                    <h2>Sign in</h2>

                    <p>
                        Enter your credentials to access StockGuard.
                    </p>

                    {(error || authError) && (
                        <div
                            className="login-error"
                            role="alert"
                        >
                            {error || authError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="login-form-group">
                            <label htmlFor="email">
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                placeholder="Enter your email"
                                autoComplete="username"
                                required
                                disabled={submitting}
                            />
                        </div>

                        <div className="login-form-group">
                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="password-input">
                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? 'text'
                                            : 'password'
                                    }
                                    value={password}
                                    onChange={(event) =>
                                        setPassword(
                                            event.target.value
                                        )
                                    }
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    required
                                    disabled={submitting}
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() =>
                                        setShowPassword(
                                            !showPassword
                                        )
                                    }
                                >
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={submitting}
                        >
                            {submitting
                                ? 'Signing In...'
                                : 'Sign In'}
                        </button>
                    </form>

                    <div className="demo-accounts">
                        <h3>Demo Accounts</h3>

                        <p>
                            Select an account to try the application.
                        </p>

                        <div className="demo-account-buttons">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => {
                                    setEmail(
                                        'employee@stockguard.com'
                                    );
                                    setPassword('Employee123!');
                                    setError('');
                                }}
                            >
                                Demo Employee
                            </button>

                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => {
                                    setEmail(
                                        'manager@stockguard.com'
                                    );
                                    setPassword('Manager123!');
                                    setError('');
                                }}
                            >
                                Demo Manager
                            </button>
                        </div>
                    </div>

                    <p className="login-footer">
                        StockGuard POS — Portfolio Demonstration
                    </p>
                </div>
            </div>
        </main>
    );
}

export default Login;