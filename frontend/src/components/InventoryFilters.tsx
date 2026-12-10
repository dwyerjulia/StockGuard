interface InventoryFiltersProps {
    search: string;
    setSearch: (value: string) => void;
    category: string;
    setCategory: (value: string) => void;
    stockStatus: string;
    setStockStatus: (value: string) => void;
    categories: string[];
    clearFilters: () => void;
}

function InventoryFilters({
    search,
    setSearch,
    category,
    setCategory,
    stockStatus,
    setStockStatus,
    categories,
    clearFilters
}: InventoryFiltersProps) {
    return (
        <div className="inventory-filters">

            <div className="inventory-filter-group">
                <label htmlFor="inventory-search">
                    Search Inventory
                </label>

                <input
                    id="inventory-search"
                    type="text"
                    placeholder="Search product or SKU..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="inventory-filter-group">
                <label htmlFor="inventory-category">
                    Category
                </label>

                <select
                    id="inventory-category"
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                >
                    <option value="All">All Categories</option>

                    {categories.map(item => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                </select>
            </div>

            <div className="inventory-filter-group">
                <label htmlFor="inventory-status">
                    Stock Status
                </label>

                <select
                    id="inventory-status"
                    value={stockStatus}
                    onChange={e => setStockStatus(e.target.value)}
                >
                    <option value="All">All Statuses</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Out of Stock">Out of Stock</option>
                </select>
            </div>

            <button
                className="inventory-secondary-button"
                onClick={clearFilters}
            >
                Clear Filters
            </button>

        </div>
    );
}

export default InventoryFilters;