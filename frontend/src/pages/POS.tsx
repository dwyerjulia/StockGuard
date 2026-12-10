import { useEffect, useState, useRef } from 'react';

import type { Product } from '../types/Product';
import type { CartItem } from '../types/CartItem';
import type { SaleResponse } from '../types/Sale';

import { getProducts, createSale } from '../services/api';

import ProductContainer from '../components/ProductContainer';
import ProductFilters from '../components/ProductFilters';
import Cart from '../components/Cart';
import CheckoutMessage from '../components/CheckoutMessage';
import InventorySummary from '../components/InventorySummary';

import '../styles/pos.css';

function POS() {
    const [products, setProducts] = useState<Product[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [refreshing, setRefreshing] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [stockStatus, setStockStatus] = useState('All');

    const [processing, setProcessing] = useState(false);
    const [checkoutLocked, setCheckoutLocked] = useState(false);

    const [checkoutResult, setCheckoutResult] =
        useState<SaleResponse | null>(null);

    const checkoutInProgress = useRef(false);

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await getProducts();

                setProducts(data);
                setLastUpdated(new Date());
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

    const refreshProducts = async () => {
        const data = await getProducts();

        setProducts(data);

        setCart((previousCart) =>
            previousCart.map((item) => {
                const updatedProduct = data.find(
                    (product) =>
                        product.variant_id ===
                        item.product.variant_id
                );

                return {
                    ...item,
                    product: updatedProduct ?? {
                        ...item.product,
                        stock_quantity: 0,
                        inventory_status: 'Out of Stock'
                    }
                };
            })
        );
    };

    const handleRefresh = async () => {
    if (
        checkoutInProgress.current ||
        checkoutLocked ||
        refreshing
    ) {
        return;
    }

    checkoutInProgress.current = true;
    setRefreshing(true);

    try {
        await refreshProducts();
        setError('');
    } catch {
        setError(
            'Unable to refresh inventory. Please try again.'
        );
    } finally {
        checkoutInProgress.current = false;
        setRefreshing(false);
    }
    };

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

    const addToCart = (product: Product) => {
        if (
            checkoutInProgress.current ||
            checkoutLocked ||
            product.stock_quantity <= 0
        ) {
            return;
        }

        setCart((previousCart) => {
            const existingItem = previousCart.find(
                (item) =>
                    item.product.variant_id ===
                    product.variant_id
            );

            if (existingItem) {
                if (
                    existingItem.quantity >=
                    product.stock_quantity
                ) {
                    return previousCart;
                }

                return previousCart.map((item) =>
                    item.product.variant_id === product.variant_id
                        ? {
                            ...item,
                            quantity: item.quantity + 1
                        }
                        : item
                );
            }

            return [
                ...previousCart,
                {
                    product: product,
                    quantity: 1
                }
            ];
        });
    };

    const increaseQuantity = (variantId: number) => {
        if (checkoutInProgress.current || checkoutLocked) {
            return;
        }

        setCart((previousCart) =>
            previousCart.map((item) => {
                if (
                    item.product.variant_id === variantId &&
                    item.quantity < item.product.stock_quantity
                ) {
                    return {
                        ...item,
                        quantity: item.quantity + 1
                    };
                }

                return item;
            })
        );
    };

    const decreaseQuantity = (variantId: number) => {
        if (checkoutInProgress.current) {
            return;
        }

        setCart((previousCart) =>
            previousCart
                .map((item) =>
                    item.product.variant_id === variantId
                        ? {
                            ...item,
                            quantity: item.quantity - 1
                        }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    };

    const removeFromCart = (variantId: number) => {
        if (checkoutInProgress.current) {
            return;
        }

        setCart((previousCart) =>
            previousCart.filter(
                (item) =>
                    item.product.variant_id !== variantId
            )
        );
    };

    const clearCart = () => {
        if (checkoutInProgress.current) {
            return;
        }

        setCart([]);
    };

    const handleCheckout = async () => {
        if (
            cart.length === 0 ||
            checkoutInProgress.current ||
            checkoutLocked ||
            cart.some(
                (item) =>
                    item.quantity > item.product.stock_quantity
            )
        ) {
            return;
        }

        checkoutInProgress.current = true;

        setProcessing(true);
        setCheckoutResult(null);

        try {
            const sale = {
                items: cart.map((item) => ({
                    variant_id: item.product.variant_id,
                    quantity: item.quantity
                }))
            };

            const result = await createSale(sale);

            setCheckoutResult(result);

            if (result.status === 'success') {
                setCart([]);
            }

            if (
                result.status === 'success' ||
                result.status === 'blocked'
            ) {
                try {
                    await refreshProducts();
                } catch {
                    setCheckoutLocked(true);

                    setError(
                        'Inventory could not be refreshed. ' +
                        'Refresh the page before starting another sale.'
                    );
                }
            } else {
                setCheckoutLocked(true);

                setError(
                    'Unexpected checkout response. ' +
                    'Verify the sales records before trying again.'
                );
            }
        } catch (error) {
            const message = error instanceof Error
                ? error.message
                : 'Unable to complete the checkout request';

            setCheckoutResult({
                status: 'error',
                message: message
            });

            setCheckoutLocked(true);

            setError(
                'The sale outcome could not be confirmed. ' +
                'Check the sales records before retrying.'
            );
        } finally {
            checkoutInProgress.current = false;
            setProcessing(false);
        }
    };

    return (
      <main className="pos-page">
        <div className="pos-header">
          <div>
            <h1>Point of Sale</h1>

            <p>Search products and complete customer purchases.</p>
          </div>

          <div className="inventory-refresh">
            <button
              className="refresh-button"
              onClick={handleRefresh}
              disabled={loading || refreshing || processing || checkoutLocked}
            >
              {refreshing ? "Refreshing..." : "Refresh Inventory"}
            </button>

            {lastUpdated && (
              <span className="last-updated">
                Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </div>
        </div>

        {checkoutResult && (
          <CheckoutMessage
            result={checkoutResult}
            onClose={() => setCheckoutResult(null)}
          />
        )}

        {checkoutLocked && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        {!loading && !error && <InventorySummary products={products} />}

        <div className="pos-layout">
          <section className="catalogue-section">
            <div className="catalogue-header">
              <h2>Product Catalogue</h2>

              <span>
                Showing {filteredProducts.length} of {products.length} product
                variants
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

            {loading && <p className="loading-message">Loading products...</p>}

            {error && !checkoutLocked && (
              <div className="error-message">{error}</div>
            )}

            {!loading && !error && (
              <fieldset
                className="catalogue-controls"
                disabled={processing || refreshing || checkoutLocked}
              >
                <ProductContainer
                  products={filteredProducts}
                  cart={cart}
                  onAddToCart={addToCart}
                />
              </fieldset>
            )}
          </section>

          <Cart
            cart={cart}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onRemove={removeFromCart}
            onClear={clearCart}
            onCheckout={handleCheckout}
            processing={processing || refreshing}
            checkoutLocked={checkoutLocked}
          />
        </div>
      </main>
    );
}

export default POS;