import type { InventoryItem } from '../types/Inventory';
import StockBadge from './StockBadge';

interface InventoryTableProps {
    inventory: InventoryItem[];
}

function InventoryTable({
    inventory
}: InventoryTableProps) {
    if (inventory.length === 0) {
        return (
            <div className="inventory-empty">
                <h3>No products found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        );
    }

    return (
        <div className="inventory-table-wrapper">

            <table className="inventory-table">

                <thead>
                    <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Size</th>
                        <th>Colour</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {inventory.map(item => (
                        <tr key={item.variant_id}>

                            <td className="inventory-product-name">
                                {item.name}
                            </td>

                            <td>{item.sku}</td>

                            <td>{item.category}</td>

                            <td>{item.size}</td>

                            <td>{item.colour}</td>

                            <td>
                                ${Number(item.price).toFixed(2)}
                            </td>

                            <td className="inventory-quantity">
                                {item.stock_quantity}
                            </td>

                            <td>
                                <StockBadge
                                    quantity={item.stock_quantity}
                                    threshold={item.low_stock_threshold}
                                />
                            </td>

                        </tr>
                    ))}
                </tbody>

            </table>

        </div>
    );
}

export default InventoryTable;