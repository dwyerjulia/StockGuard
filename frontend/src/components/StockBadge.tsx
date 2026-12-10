interface StockBadgeProps {
    quantity: number;
    threshold: number;
}

function StockBadge({ quantity, threshold }: StockBadgeProps) {
    if (quantity === 0) {
        return (
            <span className="stock-badge out-of-stock">
                Out of Stock
            </span>
        );
    }

    if (quantity <= threshold) {
        return (
            <span className="stock-badge low-stock">
                Low Stock: {quantity}
            </span>
        );
    }

    return (
        <span className="stock-badge in-stock">
            In Stock: {quantity}
        </span>
    );
}

export default StockBadge;