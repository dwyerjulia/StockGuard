import type { Product } from '../types/Product';
import StockBadge from './StockBadge';

interface ProductCardProps {
    product: Product;
    onAddToCart: (product: Product) => void;
    onRequestCorrection: (product: Product) => void;
    cartQuantity: number;
}

function ProductCard({
    product,
    onAddToCart,
    onRequestCorrection,
    cartQuantity
}: ProductCardProps) {
    const remainingStock =
        product.stock_quantity - cartQuantity;

    return (
        <article className="product-card">

            <div className="product-image">

                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                    />
                ) : (
                    <div className="product-image-placeholder">
                        {product.category}
                    </div>
                )}

            </div>

            <div className="product-details">

                <span className="product-category">
                    {product.category}
                </span>

                <h3>{product.name}</h3>

                <p className="product-variant">
                    {product.colour} | {product.size}
                </p>

                <p className="product-sku">
                    {product.sku}
                </p>

                <p className="product-price">
                    ${Number(product.price).toFixed(2)}
                </p>

                <StockBadge
                    quantity={product.stock_quantity}
                    threshold={product.low_stock_threshold}
                />

                {cartQuantity > 0 && (
                    <p className="product-cart-quantity">
                        In cart: {cartQuantity}
                    </p>
                )}

                <button
                    className="add-to-cart-button"
                    onClick={() => onAddToCart(product)}
                    disabled={remainingStock <= 0}
                >
                    {product.stock_quantity === 0
                        ? 'Out of Stock'
                        : remainingStock <= 0
                            ? 'Stock Limit Reached'
                            : 'Add to Cart'}
                </button>

                <button
                    className="request-correction-button"
                    onClick={() =>
                        onRequestCorrection(product)
                    }
                >
                    Request Stock Correction
                </button>

            </div>

        </article>
    );
}

export default ProductCard;