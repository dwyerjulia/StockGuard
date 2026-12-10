import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

function Navbar() {
    const { user, logout, isManager } = useAuth();

    const navigate = useNavigate();

    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    const handleLogout = async () => {
        setLoggingOut(true);
        setError('');

        try {
            await logout();

            navigate('/login', {
                replace: true
            });
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to log out'
            );
        } finally {
            setLoggingOut(false);
        }
    };

    if (!user) {
        return null;
    }

    return (
        <nav className="navbar">
            <div className="navbar-brand">

    <img
        src="/stockguard-logo.svg"
        alt=""
        className="navbar-logo"
    />

    <div className="navbar-brand-text">

        <span className="navbar-brand-name">
            StockGuard POS
        </span>

        <span className="navbar-brand-tagline">
            Smarter sales. Protected inventory.
        </span>

    </div>

</div>

            <div className="navbar-links">
                <NavLink to="/" end>
                    Point of Sale
                </NavLink>

                {isManager && (
                    <>
                        <NavLink to="/inventory">
                            Inventory
                        </NavLink>

                        <NavLink to="/reports">
                            Reports
                        </NavLink>
                    </>
                )}
            </div>

            <div className="navbar-account">
                <div className="navbar-user">
                    <strong>
                        {user.first_name} {user.last_name}
                    </strong>

                    <span className="navbar-role">
                        {user.role}
                    </span>
                </div>

                <button
                    className="logout-button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                >
                    {loggingOut ? 'Signing Out...' : 'Logout'}
                </button>

                {error && (
                    <span
                        className="navbar-error"
                        role="alert"
                    >
                        {error}
                    </span>
                )}
            </div>
        </nav>
    );
}

export default Navbar;