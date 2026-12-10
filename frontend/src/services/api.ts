import type { Product } from '../types/Product';
import type { SaleRequest, SaleResponse } from '../types/Sale';
import type {
    User,
    LoginRequest,
    AuthResponse
} from '../types/User';

const API_URL = 'http://localhost:3000/api';

const checkSession = (response: Response): void => {
    if (response.status === 401) {
        window.location.replace('/login');

        throw new Error(
            'Your session has expired. Please log in again.'
        );
    }
};

export const getProducts = async (): Promise<Product[]> => {
    const response = await fetch(`${API_URL}/variants`, {
        credentials: 'include'
    });

    checkSession(response);

    if (!response.ok) {
        throw new Error('Failed to retrieve products');
    }

    return response.json();
};

export const createSale = async (
    sale: SaleRequest
): Promise<SaleResponse> => {
    const response = await fetch(`${API_URL}/sales`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(sale)
    });

    checkSession(response);

    const data: SaleResponse = await response.json();

    if (!response.ok && response.status !== 409) {
        throw new Error(
            data.message || 'Failed to complete sale'
        );
    }

    return data;
};

export const loginUser = async (
    credentials: LoginRequest
): Promise<AuthResponse> => {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(credentials)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Login failed');
    }

    return data;
};

export const getCurrentUser = async (): Promise<User | null> => {
    const response = await fetch(`${API_URL}/auth/me`, {
        credentials: 'include'
    });

    if (response.status === 401) {
        return null;
    }

    if (!response.ok) {
        throw new Error('Unable to retrieve current user');
    }

    const data: AuthResponse = await response.json();

    return data.user;
};

export const logoutUser = async (): Promise<void> => {
    const response = await fetch(`${API_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include'
    });

    if (!response.ok && response.status !== 401) {
        throw new Error('Unable to log out');
    }
};