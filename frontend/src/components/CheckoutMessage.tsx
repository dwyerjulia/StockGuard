import type { SaleResponse } from '../types/Sale';

interface CheckoutMessageProps {
    result: SaleResponse;
    onClose: () => void;
}

function CheckoutMessage({
    result,
    onClose
}: CheckoutMessageProps) {
    return (
        <div
            className={`checkout-message ${result.status}`}
            role={result.status === 'success' ? 'status' : 'alert'}
        >
            <div className="checkout-message-header">
                <h3>
                    {result.status === 'success'
                        ? 'Sale Completed'
                        : result.status === 'blocked'
                            ? 'Checkout Blocked'
                            : 'Checkout Error'}
                </h3>

                <button
                    className="close-message-button"
                    onClick={onClose}
                    aria-label="Close message"
                >
                    ×
                </button>
            </div>

            <p>{result.message}</p>

            {result.status === 'success' && (
                <div className="sale-confirmation">
                    <p>Sale ID: #{result.sale_id}</p>

                    <p>
                        Total: $
                        {Number(result.total_amount).toFixed(2)}
                    </p>
                </div>
            )}

            {result.blocked_items?.map((item) => (
                <div
                    className="blocked-item"
                    key={item.variant_id}
                >
                    <strong>{item.name}</strong>

                    <p>SKU: {item.sku}</p>

                    <p>
                        Requested: {item.requested_quantity}
                    </p>

                    <p>
                        Available: {item.available_quantity}
                    </p>
                </div>
            ))}

            {result.status === 'blocked' && (
                <p className="blocked-instructions">
                    Adjust the quantities in your cart or
                    contact a manager to verify the inventory.
                </p>
            )}
        </div>
    );
}

export default CheckoutMessage;