import type { Product } from '../types/Product';
import type {
    SaleRequest,
    SaleResponse
} from '../types/Sale';

const API_URL = 'http://localhost:3000/api';

export const getProducts = async (): Promise<Product[]> => {
    const response = await fetch(`${API_URL}/variants`);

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
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(sale)
    });

    const data: SaleResponse = await response.json();

    if (!response.ok && response.status !== 409) {
        throw new Error(data.message || 'Failed to complete sale');
    }

    return data;
};