export interface ReportSummary {
    total_revenue: string;
    successful_sales: number;
    units_sold: number;
    blocked_items: number;
    approved_corrections: number;
    rejected_corrections: number;
    pending_corrections: number;
    negative_inventory_records: number;
}

export interface DailyReport {
    report_date: string;
    successful_sales: number;
    blocked_items: number;
    revenue: string;
}

export interface BlockedSale {
    attempt_id: number;
    variant_id: number;
    user_id: number;
    product_name: string;
    category: string;
    sku: string;
    size: string;
    colour: string;
    employee_name: string;
    requested_quantity: number;
    available_quantity: number;
    excess_quantity: number;
    created_at: string;
}

export interface AdjustmentReport {
    adjustment_id: number;
    variant_id: number;
    product_name: string;
    sku: string;
    size: string;
    colour: string;
    previous_quantity: number;
    reported_quantity: number;
    approved_quantity: number | null;
    quantity_change: number;
    reason: string;
    review_notes: string | null;
    status: 'pending' | 'approved' | 'rejected';
    requested_by_name: string;
    reviewed_by_name: string | null;
    created_at: string;
    reviewed_at: string | null;
}

export interface SalesHistory {
    sale_id: number;
    total_amount: string;
    created_at: string;
    employee_name: string;
}