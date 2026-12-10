USE stockguard;

INSERT INTO products
    (name, description, category, price)
VALUES
    ('Knit Sweater', 'Soft everyday knit sweater', 'Tops', 69.99),
    ('Tailored Pants', 'Classic tailored dress pants', 'Bottoms', 89.99),
    ('Linen Blouse', 'Lightweight linen blouse', 'Tops', 59.99),
    ('Everyday Tote', 'Everyday carryall tote bag', 'Accessories', 49.99),
    ('Straight Leg Jeans', 'Classic straight leg denim', 'Bottoms', 79.99),
    ('Classic Blazer', 'Structured everyday blazer', 'Outerwear', 119.99),
    ('Basic T-Shirt', 'Comfortable cotton t-shirt', 'Tops', 29.99),
    ('Midi Skirt', 'Flowing midi-length skirt', 'Bottoms', 64.99);

    INSERT INTO product_variants
    (product_id, sku, size, colour, stock_quantity)
VALUES
    (1, 'KS-CRM-S', 'S', 'Cream', 3),
    (1, 'KS-CRM-M', 'M', 'Cream', 5),
    (1, 'KS-CRM-L', 'L', 'Cream', 0),

    (2, 'TP-BLK-S', 'S', 'Black', 0),
    (2, 'TP-BLK-M', 'M', 'Black', 4),
    (2, 'TP-BLK-L', 'L', 'Black', 2),

    (3, 'LB-WHT-S', 'S', 'White', 6),
    (3, 'LB-WHT-M', 'M', 'White', 1),
    (3, 'LB-WHT-L', 'L', 'White', 3),

    (4, 'ET-BRN-OS', 'One Size', 'Brown', 8),
    (4, 'ET-BLK-OS', 'One Size', 'Black', 4),

    (5, 'SJ-BLU-26', '26', 'Blue', 2),
    (5, 'SJ-BLU-28', '28', 'Blue', 5),
    (5, 'SJ-BLU-30', '30', 'Blue', 0),

    (6, 'CB-BLK-S', 'S', 'Black', 3),
    (6, 'CB-BLK-M', 'M', 'Black', 1),
    (6, 'CB-BLK-L', 'L', 'Black', 4),

    (7, 'BT-WHT-S', 'S', 'White', 10),
    (7, 'BT-WHT-M', 'M', 'White', 12),
    (7, 'BT-WHT-L', 'L', 'White', 7),

    (8, 'MS-BLK-S', 'S', 'Black', 0),
    (8, 'MS-BLK-M', 'M', 'Black', 2),
    (8, 'MS-BLK-L', 'L', 'Black', 5);

    UPDATE products
SET image_url = '/images/knit-sweater.jpg'
WHERE name = 'Knit Sweater';

UPDATE products
SET image_url = '/images/tailored-pants.jpg'
WHERE name = 'Tailored Pants';

UPDATE products
SET image_url = '/images/linen-blouse.jpg'
WHERE name = 'Linen Blouse';

UPDATE products
SET image_url = '/images/everyday-tote.jpg'
WHERE name = 'Everyday Tote';

UPDATE products
SET image_url = '/images/straight-leg-jeans.jpg'
WHERE name = 'Straight Leg Jeans';

UPDATE products
SET image_url = '/images/classic-blazer.jpg'
WHERE name = 'Classic Blazer';

UPDATE products
SET image_url = '/images/basic-tshirt.jpg'
WHERE name = 'Basic T-Shirt';

UPDATE products
SET image_url = '/images/midi-skirt.jpg'
WHERE name = 'Midi Skirt';