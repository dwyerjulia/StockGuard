import { createContext } from 'react';
import type { User } from '../types/User';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    authError: string;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    isManager: boolean;
}

export const AuthContext = createContext<
    AuthContextType | undefined
>(undefined);