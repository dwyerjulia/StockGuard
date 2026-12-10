import type { Product } from '../types/Product';
import ProductCard from './ProductCard';

interface ProductContainerProps {
    products: Product[];
}

function ProductContainer({ products }: ProductContainerProps) {
    if (products.length === 0) {
        return (
            <div className="empty-products">
                <p>No products found.</p>
            </div>
        );
    }

    return (
        <div className="product-container">
            {products.map((product) => (
                <ProductCard
                    key={product.variant_id}
                    product={product}
                />
            ))}
        </div>
    );
}

export default ProductContainer;