import { Link } from 'react-router-dom';
import '../styles/accessDenied.css';

function AccessDenied() {
    return (
        <main className="access-denied-page">
            <div className="access-denied-card">
                <div className="access-denied-icon">
                    !
                </div>

                <span className="access-denied-code">
                    ERROR 403
                </span>

                <h1>Access Denied</h1>

                <p>
                    You do not have permission to access
                    this area of StockGuard.
                </p>

                <p>
                    This feature is restricted to managers.
                    Please contact your manager if you
                    require assistance.
                </p>

                <Link
                    to="/"
                    className="return-pos-button"
                >
                    Return to Point of Sale
                </Link>
            </div>
        </main>
    );
}

export default AccessDenied;