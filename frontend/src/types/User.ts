export interface User {
    user_id: number;
    first_name: string;
    last_name: string;
    email: string;
    role: 'employee' | 'manager';
}

export interface LoginRequest {
    email: string;
    password: string;
}

export interface AuthResponse {
    status: string;
    message?: string;
    user: User;
}