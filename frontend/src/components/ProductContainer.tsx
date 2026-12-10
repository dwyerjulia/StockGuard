import type { Product } from '../types/Product';
import type { CartItem } from '../types/CartItem';

import ProductCard from './ProductCard';

interface ProductContainerProps {
    products: Product[];
    cart: CartItem[];
    onAddToCart: (product: Product) => void;
    onRequestCorrection: (product: Product) => void;
}

function ProductContainer({
    products,
    cart,
    onAddToCart,
    onRequestCorrection
}: ProductContainerProps) {
    if (products.length === 0) {
        return (
            <div className="empty-products">
                <h3>No products found</h3>

                <p>
                    Try changing your search or filters.
                </p>
            </div>
        );
    }

    return (
        <div className="product-container">

            {products.map(product => {
                const cartItem = cart.find(
                    item =>
                        item.product.variant_id ===
                        product.variant_id
                );

                return (
                    <ProductCard
                        key={product.variant_id}
                        product={product}
                        onAddToCart={onAddToCart}
                        onRequestCorrection={
                            onRequestCorrection
                        }
                        cartQuantity={
                            cartItem?.quantity ?? 0
                        }
                    />
                );
            })}

        </div>
    );
}

export default ProductContainer;