import type { Product } from '../types/Product';
import type { SaleRequest, SaleResponse } from '../types/Sale';
import type {
    User,
    LoginRequest,
    AuthResponse
} from '../types/User';

import type { InventoryItem } from '../types/Inventory';

import type {
    InventoryAdjustment,
    CorrectionRequestData,
    ApprovalData,
    RejectionData,
    CorrectionResponse
} from '../types/InventoryAdjustment';

import type {
    ReportSummary,
    DailyReport,
    BlockedSale,
    AdjustmentReport,
    SalesHistory
} from '../types/Report';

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

export const getInventory = async (): Promise<InventoryItem[]> => {
    const response = await fetch(`${API_URL}/inventory`, {
        credentials: 'include'
    });

    checkSession(response);

    if (!response.ok) {
        throw new Error('Failed to retrieve inventory');
    }

    return response.json();
};

export const getCorrectionRequests = async (
    status?: 'pending' | 'approved' | 'rejected'
): Promise<InventoryAdjustment[]> => {
    const url = status
        ? `${API_URL}/corrections?status=${status}`
        : `${API_URL}/corrections`;

    const response = await fetch(url, {
        credentials: 'include'
    });

    checkSession(response);

    if (!response.ok) {
        throw new Error('Failed to retrieve correction requests');
    }

    return response.json();
};

export const createCorrectionRequest = async (
    request: CorrectionRequestData
): Promise<CorrectionResponse> => {
    const response = await fetch(`${API_URL}/corrections`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(request)
    });

    checkSession(response);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Failed to submit correction request'
        );
    }

    return data;
};

export const approveCorrectionRequest = async (
    id: number,
    approval: ApprovalData
): Promise<CorrectionResponse> => {
    const response = await fetch(
        `${API_URL}/corrections/${id}/approve`,
        {
            method: 'PATCH',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(approval)
        }
    );

    checkSession(response);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Failed to approve correction request'
        );
    }

    return data;
};

export const rejectCorrectionRequest = async (
    id: number,
    rejection: RejectionData
): Promise<CorrectionResponse> => {
    const response = await fetch(
        `${API_URL}/corrections/${id}/reject`,
        {
            method: 'PATCH',
            credentials: 'include',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(rejection)
        }
    );

    checkSession(response);

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || 'Failed to reject correction request'
        );
    }

    return data;
};

export const getReportSummary =
    async (): Promise<ReportSummary> => {
        const response = await fetch(
            `${API_URL}/reports/summary`,
            {
                credentials: 'include'
            }
        );

        checkSession(response);

        if (!response.ok) {
            throw new Error('Failed to retrieve report summary');
        }

        return response.json();
    };

export const getDailyReport =
    async (): Promise<DailyReport[]> => {
        const response = await fetch(
            `${API_URL}/reports/daily`,
            {
                credentials: 'include'
            }
        );

        checkSession(response);

        if (!response.ok) {
            throw new Error('Failed to retrieve daily report');
        }

        return response.json();
    };

export const getBlockedSales =
    async (): Promise<BlockedSale[]> => {
        const response = await fetch(
            `${API_URL}/reports/blocked-sales`,
            {
                credentials: 'include'
            }
        );

        checkSession(response);

        if (!response.ok) {
            throw new Error('Failed to retrieve blocked checkout items');
        }

        return response.json();
    };

export const getAdjustmentReport =
    async (): Promise<AdjustmentReport[]> => {
        const response = await fetch(
            `${API_URL}/reports/adjustments`,
            {
                credentials: 'include'
            }
        );

        checkSession(response);

        if (!response.ok) {
            throw new Error('Failed to retrieve adjustment report');
        }

        return response.json();
    };

export const getSalesHistory =
    async (): Promise<SalesHistory[]> => {
        const response = await fetch(
            `${API_URL}/sales`,
            {
                credentials: 'include'
            }
        );

        checkSession(response);

        if (!response.ok) {
            throw new Error('Failed to retrieve sales history');
        }

        return response.json();
    };