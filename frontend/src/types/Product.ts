export interface Product {
    variant_id: number;
    product_id: number;
    name: string;
    description: string | null;
    category: string;
    price: string;
    image_url: string | null;
    sku: string;
    size: string;
    colour: string;
    stock_quantity: number;
    low_stock_threshold: number;
    inventory_status: string;
}