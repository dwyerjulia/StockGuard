import type { Product } from '../types/Product';
import type { CartItem } from '../types/CartItem';
import ProductCard from './ProductCard';

interface ProductContainerProps {
    products: Product[];
    cart: CartItem[];
    onAddToCart: (product: Product) => void;
}

function ProductContainer({
    products,
    cart,
    onAddToCart
}: ProductContainerProps) {
    if (products.length === 0) {
        return (
            <div className="empty-products">
                <p>No products found.</p>
            </div>
        );
    }

    return (
        <div className="product-container">
            {products.map((product) => {
                const cartItem = cart.find(
                    (item) =>
                        item.product.variant_id ===
                        product.variant_id
                );

                return (
                    <ProductCard
                        key={product.variant_id}
                        product={product}
                        onAddToCart={onAddToCart}
                        cartQuantity={cartItem?.quantity ?? 0}
                    />
                );
            })}
        </div>
    );
}

export default ProductContainer;