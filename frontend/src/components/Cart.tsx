import type { CartItem as CartItemType } from '../types/CartItem';
import CartItem from './CartItem';

interface CartProps {
    cart: CartItemType[];
    onIncrease: (variantId: number) => void;
    onDecrease: (variantId: number) => void;
    onRemove: (variantId: number) => void;
    onClear: () => void;
    onCheckout: () => void;
    processing: boolean;
    checkoutLocked: boolean;
}

function Cart({
    cart,
    onIncrease,
    onDecrease,
    onRemove,
    onClear,
    onCheckout,
    processing,
    checkoutLocked
}: CartProps) {
    const totalQuantity = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const subtotal = cart.reduce(
        (total, item) =>
            total +
            Math.round(Number(item.product.price) * 100) *
            item.quantity,
        0
    ) / 100;

    const hasInsufficientStock = cart.some(
        (item) =>
            item.quantity > item.product.stock_quantity
    );

    return (
        <aside className="cart">
            <div className="cart-header">
                <div>
                    <h2>Current Sale</h2>

                    <span>{totalQuantity} items</span>
                </div>

                <button
                    className="clear-cart-button"
                    onClick={onClear}
                    disabled={
                        cart.length === 0 || processing
                    }
                >
                    Clear Cart
                </button>
            </div>

            <div className="cart-items">
                {cart.length === 0 ? (
                    <div className="empty-cart">
                        <h3>Your cart is empty</h3>

                        <p>Add products to begin a sale.</p>
                    </div>
                ) : (
                    cart.map((item) => (
                        <CartItem
                            key={item.product.variant_id}
                            item={item}
                            onIncrease={onIncrease}
                            onDecrease={onDecrease}
                            onRemove={onRemove}
                            processing={processing}
                        />
                    ))
                )}
            </div>

            <div className="cart-summary">
                <div className="subtotal-row">
                    <span>Subtotal</span>

                    <strong>${subtotal.toFixed(2)}</strong>
                </div>

                {hasInsufficientStock && (
                    <p className="cart-stock-warning">
                        Some quantities exceed available stock.
                        Please adjust your cart.
                    </p>
                )}

                <button
                    className="checkout-button"
                    onClick={onCheckout}
                    disabled={
                        cart.length === 0 ||
                        processing ||
                        hasInsufficientStock ||
                        checkoutLocked
                    }
                >
                    {processing
                        ? 'Processing Sale...'
                        : 'Complete Sale'}
                </button>

                <p className="cart-protection-message">
                    Inventory protected by StockGuard
                </p>
            </div>
        </aside>
    );
}

export default Cart;