interface ProductFiltersProps {
    search: string;
    setSearch: (value: string) => void;
    category: string;
    setCategory: (value: string) => void;
    stockStatus: string;
    setStockStatus: (value: string) => void;
    categories: string[];
    clearFilters: () => void;
}

function ProductFilters({
    search,
    setSearch,
    category,
    setCategory,
    stockStatus,
    setStockStatus,
    categories,
    clearFilters
}: ProductFiltersProps) {
    return (
        <div className="product-filters">
            <div className="filter-group search-group">
                <label htmlFor="product-search">
                    Search Products
                </label>

                <input
                    id="product-search"
                    type="text"
                    placeholder="Search name, SKU, colour or size..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                />
            </div>

            <div className="filter-group">
                <label htmlFor="category-filter">
                    Category
                </label>

                <select
                    id="category-filter"
                    value={category}
                    onChange={(event) =>
                        setCategory(event.target.value)
                    }
                >
                    <option value="All">All Categories</option>

                    {categories.map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="stock-filter">
                    Inventory Status
                </label>

                <select
                    id="stock-filter"
                    value={stockStatus}
                    onChange={(event) =>
                        setStockStatus(event.target.value)
                    }
                >
                    <option value="All">All Inventory</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">
                        Out of Stock
                    </option>
                </select>
            </div>

            <button
                className="clear-filters-button"
                onClick={clearFilters}
            >
                Clear Filters
            </button>
        </div>
    );
}

export default ProductFilters;