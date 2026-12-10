import { useEffect, useState } from 'react';

import type { Product } from '../types/Product';
import { getProducts } from '../services/api';
import ProductContainer from '../components/ProductContainer';
import ProductFilters from '../components/ProductFilters';

import '../styles/pos.css';

function POS() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [stockStatus, setStockStatus] = useState('All');

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await getProducts();

                setProducts(data);
            } catch (error) {
                if (error instanceof Error) {
                    setError(error.message);
                } else {
                    setError('Unable to load products');
                }
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    const categories = Array.from(
        new Set(products.map((product) => product.category))
    ).sort();

    const filteredProducts = products.filter((product) => {
        const searchTerm = search.trim().toLowerCase();

        const matchesSearch =
            product.name.toLowerCase().includes(searchTerm) ||
            product.sku.toLowerCase().includes(searchTerm) ||
            product.colour.toLowerCase().includes(searchTerm) ||
            product.size.toLowerCase().includes(searchTerm);

        const matchesCategory =
            category === 'All' ||
            product.category === category;

        const matchesStock =
            stockStatus === 'All' ||
            product.inventory_status === stockStatus;

        return matchesSearch &&
            matchesCategory &&
            matchesStock;
    });

    const clearFilters = () => {
        setSearch('');
        setCategory('All');
        setStockStatus('All');
    };

    return (
        <main className="pos-page">
            <div className="pos-header">
                <h1>Point of Sale</h1>

                <p>
                    Search products and complete customer purchases.
                </p>
            </div>

            <section className="catalogue-section">
                <div className="catalogue-header">
                    <h2>Product Catalogue</h2>

                    <span>
                        Showing {filteredProducts.length} of{' '}
                        {products.length} product variants
                    </span>
                </div>

                <ProductFilters
                    search={search}
                    setSearch={setSearch}
                    category={category}
                    setCategory={setCategory}
                    stockStatus={stockStatus}
                    setStockStatus={setStockStatus}
                    categories={categories}
                    clearFilters={clearFilters}
                />

                {loading && (
                    <p className="loading-message">
                        Loading products...
                    </p>
                )}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {!loading && !error && (
                    <ProductContainer
                        products={filteredProducts}
                    />
                )}
            </section>
        </main>
    );
}

export default POS;