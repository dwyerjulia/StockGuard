import {
    BrowserRouter,
    Routes,
    Route,
    Navigate
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { useAuth } from './hooks/useAuth';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import POS from './pages/POS';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import Login from './pages/Login';
import AccessDenied from './pages/AccessDenied';

import './App.css';

function AppRoutes() {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="auth-loading">
                <h2>StockGuard POS</h2>
                <p>Checking your session...</p>
            </div>
        );
    }

    return (
        <>
            {user && <Navbar />}

            <Routes>
                <Route
                    path="/login"
                    element={
                        user
                            ? <Navigate to="/" replace />
                            : <Login />
                    }
                />

                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <POS />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/inventory"
                    element={
                        <ProtectedRoute managerOnly>
                            <Inventory />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/reports"
                    element={
                        <ProtectedRoute managerOnly>
                            <Reports />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/access-denied"
                    element={
                        <ProtectedRoute>
                            <AccessDenied />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="*"
                    element={
                        <Navigate
                            to={user ? '/' : '/login'}
                            replace
                        />
                    }
                />
            </Routes>
        </>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;