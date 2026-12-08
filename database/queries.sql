SELECT
    p.product_id,
    p.name,
    p.category,
    p.price,
    v.variant_id,
    v.sku,
    v.size,
    v.colour,
    v.stock_quantity
FROM products p
INNER JOIN product_variants v
    ON p.product_id = v.product_id
ORDER BY p.name, v.variant_id;

SELECT
    p.name,
    v.sku,
    v.size,
    v.colour,
    v.stock_quantity
FROM products p
INNER JOIN product_variants v
    ON p.product_id = v.product_id
WHERE v.stock_quantity = 0;

SELECT
    p.name,
    v.sku,
    v.size,
    v.colour,
    v.stock_quantity,
    v.low_stock_threshold
FROM products p
INNER JOIN product_variants v
    ON p.product_id = v.product_id
WHERE v.stock_quantity > 0
    AND v.stock_quantity <= v.low_stock_threshold;

    SELECT
    p.name,
    v.sku,
    v.size,
    v.colour,
    v.stock_quantity,
    CASE
        WHEN v.stock_quantity = 0
            THEN 'Out of Stock'
        WHEN v.stock_quantity <= v.low_stock_threshold
            THEN 'Low Stock'
        ELSE 'In Stock'
    END AS inventory_status
FROM products p
INNER JOIN product_variants v
    ON p.product_id = v.product_id;