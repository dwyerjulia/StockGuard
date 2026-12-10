import type { Product } from '../types/Product';
import StockBadge from './StockBadge';

interface ProductCardProps {
    product: Product;
}

function ProductCard({ product }: ProductCardProps) {
    return (
        <div className="product-card">
            <div className="product-image">
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt={product.name}
                    />
                ) : (
                    <span>{product.category}</span>
                )}
            </div>

            <div className="product-details">
                <span className="product-category">
                    {product.category}
                </span>

                <h3>{product.name}</h3>

                <p className="product-variant">
                    {product.colour} / {product.size}
                </p>

                <p className="product-sku">
                    SKU: {product.sku}
                </p>

                <p className="product-price">
                    ${Number(product.price).toFixed(2)}
                </p>

                <StockBadge
                    quantity={product.stock_quantity}
                    threshold={product.low_stock_threshold}
                />

                <button
                    className="add-to-cart-button"
                    disabled
                >
                    {product.stock_quantity === 0
                        ? 'Out of Stock'
                        : 'Add to Cart'}
                </button>
            </div>
        </div>
    );
}

export default ProductCard;
