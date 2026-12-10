import type { CartItem as CartItemType } from '../types/CartItem';

interface CartItemProps {
    item: CartItemType;
    onIncrease: (variantId: number) => void;
    onDecrease: (variantId: number) => void;
    onRemove: (variantId: number) => void;
    processing: boolean;
}

function CartItem({
    item,
    onIncrease,
    onDecrease,
    onRemove,
    processing
}: CartItemProps) {
    const product = item.product;

    const itemTotal =
        Math.round(Number(product.price) * 100) *
        item.quantity / 100;

    return (
        <div className="cart-item">
            <div className="cart-item-header">
                <div>
                    <h4>{product.name}</h4>

                    <p>
                        {product.colour} / {product.size}
                    </p>

                    <span className="cart-item-sku">
                        {product.sku}
                    </span>
                </div>

                <button
                    className="remove-item-button"
                    onClick={() =>
                        onRemove(product.variant_id)
                    }
                    disabled={processing}
                >
                    Remove
                </button>
            </div>

            <div className="cart-item-bottom">
                <div className="quantity-selector">
                    <button
                        aria-label="Decrease quantity"
                        onClick={() =>
                            onDecrease(product.variant_id)
                        }
                        disabled={processing}
                    >
                        -
                    </button>

                    <span>{item.quantity}</span>

                    <button
                        aria-label="Increase quantity"
                        onClick={() =>
                            onIncrease(product.variant_id)
                        }
                        disabled={
                            processing ||
                            item.quantity >=
                            product.stock_quantity
                        }
                    >
                        +
                    </button>
                </div>

                <span className="cart-item-total">
                    ${itemTotal.toFixed(2)}
                </span>
            </div>

            {item.quantity > product.stock_quantity ? (
                <p className="cart-stock-warning">
                    Insufficient stock. Only{' '}
                    {product.stock_quantity} available.
                </p>
            ) : item.quantity === product.stock_quantity ? (
                <p className="stock-limit-message">
                    Maximum available stock reached
                </p>
            ) : null}
        </div>
    );
}

export default CartItem;