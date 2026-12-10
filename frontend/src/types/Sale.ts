export interface SaleItem {
    variant_id: number;
    quantity: number;
}

export interface SaleRequest {
    items: SaleItem[];
}

export interface BlockedItem {
    variant_id: number;
    name: string;
    sku: string;
    requested_quantity: number;
    available_quantity: number;
}

export interface SaleResponse {
    status: string;
    message: string;
    sale_id?: number;
    total_amount?: string;
    blocked_items?: BlockedItem[];
}