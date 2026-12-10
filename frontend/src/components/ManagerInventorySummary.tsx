import type { InventoryItem } from '../types/Inventory';

interface ManagerInventorySummaryProps {
    inventory: InventoryItem[];
    pendingCount: number;
}

function ManagerInventorySummary({
    inventory,
    pendingCount
}: ManagerInventorySummaryProps) {
    const totalVariants = inventory.length;

    const lowStock = inventory.filter(
        item =>
            item.stock_quantity > 0 &&
            item.stock_quantity <= item.low_stock_threshold
    ).length;

    const outOfStock = inventory.filter(
        item => item.stock_quantity === 0
    ).length;

    return (
        <div className="manager-summary">

            <div className="manager-summary-card">
                <span>Total Variants</span>
                <h2>{totalVariants}</h2>
                <p>Active product variants</p>
            </div>

            <div className="manager-summary-card summary-low">
                <span>Low Stock</span>
                <h2>{lowStock}</h2>
                <p>Items requiring attention</p>
            </div>

            <div className="manager-summary-card summary-out">
                <span>Out of Stock</span>
                <h2>{outOfStock}</h2>
                <p>Unavailable for purchase</p>
            </div>

            <div className="manager-summary-card summary-pending">
                <span>Pending Requests</span>
                <h2>{pendingCount}</h2>
                <p>Awaiting manager review</p>
            </div>

        </div>
    );
}

export default ManagerInventorySummary;