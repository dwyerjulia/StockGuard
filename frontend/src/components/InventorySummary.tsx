import type { Product } from '../types/Product';

interface InventorySummaryProps {
    products: Product[];
}

function InventorySummary({ products }: InventorySummaryProps) {
    const totalProducts = products.length;

    const inStock = products.filter(
        (product) =>
            product.stock_quantity > product.low_stock_threshold
    ).length;

    const lowStock = products.filter(
        (product) =>
            product.stock_quantity > 0 &&
            product.stock_quantity <= product.low_stock_threshold
    ).length;

    const outOfStock = products.filter(
        (product) => product.stock_quantity === 0
    ).length;

    return (
        <div className="inventory-summary">
            <div className="summary-card">
                <span>Total Variants</span>
                <h2>{totalProducts}</h2>
                <p>Product catalogue</p>
            </div>

            <div className="summary-card summary-in-stock">
                <span>In Stock</span>
                <h2>{inStock}</h2>
                <p>Healthy inventory levels</p>
            </div>

            <div className="summary-card summary-low-stock">
                <span>Low Stock</span>
                <h2>{lowStock}</h2>
                <p>Replenishment recommended</p>
            </div>

            <div className="summary-card summary-out-of-stock">
                <span>Out of Stock</span>
                <h2>{outOfStock}</h2>
                <p>Unavailable for purchase</p>
            </div>
        </div>
    );
}

export default InventorySummary;