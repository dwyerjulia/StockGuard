import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../hooks/useAuth';

interface ProtectedRouteProps {
    children: ReactNode;
    managerOnly?: boolean;
}

function ProtectedRoute({
    children,
    managerOnly = false
}: ProtectedRouteProps) {
    const { user, loading, isManager } = useAuth();

    if (loading) {
        return (
            <div className="auth-loading">
                <h2>StockGuard POS</h2>
                <p>Checking your session...</p>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (managerOnly && !isManager) {
        return <Navigate to="/access-denied" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;