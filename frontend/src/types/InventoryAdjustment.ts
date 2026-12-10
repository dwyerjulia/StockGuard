export interface InventoryAdjustment {
    adjustment_id: number;
    variant_id: number;
    product_name: string;
    sku: string;
    size: string;
    colour: string;
    current_quantity: number;
    previous_quantity: number;
    reported_quantity: number;
    approved_quantity: number | null;
    reason: string;
    review_notes: string | null;
    status: 'pending' | 'approved' | 'rejected';
    created_at: string;
    reviewed_at: string | null;
    requested_by_name: string;
    reviewed_by_name: string | null;
}

export interface CorrectionRequestData {
    variant_id: number;
    reported_quantity: number;
    reason: string;
}

export interface ApprovalData {
    approved_quantity: number;
    review_notes: string;
}

export interface RejectionData {
    review_notes: string;
}

export interface CorrectionResponse {
    status: string;
    message: string;
    adjustment_id: number;
    variant_id?: number;
    previous_quantity?: number;
    approved_quantity?: number;
}