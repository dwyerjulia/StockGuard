import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types/User';

import { AuthContext } from './authContextDefinition';

import {
    loginUser,
    logoutUser,
    getCurrentUser
} from '../services/api';

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({
    children
}: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState('');

    useEffect(() => {
        const checkSession = async () => {
            try {
                const currentUser = await getCurrentUser();

                setUser(currentUser);
            } catch (error) {
                console.error(error);

                setUser(null);
                setAuthError(
                    'Unable to connect to the authentication server.'
                );
            } finally {
                setLoading(false);
            }
        };

        checkSession();
    }, []);

    const login = async (
        email: string,
        password: string
    ) => {
        const response = await loginUser({
            email,
            password
        });

        setUser(response.user);
        setAuthError('');
    };

    const logout = async () => {
        await logoutUser();

        setUser(null);
        setAuthError('');
    };

    const isManager = user?.role === 'manager';

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                authError,
                login,
                logout,
                isManager
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}