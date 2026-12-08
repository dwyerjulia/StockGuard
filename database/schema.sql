CREATE DATABASE IF NOT EXISTS stockguard
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE stockguard;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('employee', 'manager') NOT NULL DEFAULT 'employee',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image_url VARCHAR(255),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CHECK (price >= 0)
) ENGINE=InnoDB;

CREATE TABLE product_variants (
    variant_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    sku VARCHAR(50) NOT NULL UNIQUE,
    size VARCHAR(20) NOT NULL,
    colour VARCHAR(50) NOT NULL,
    stock_quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT NOT NULL DEFAULT 3,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id)
        REFERENCES products(product_id),

    UNIQUE (product_id, size, colour),

    CHECK (stock_quantity >= 0),
    CHECK (low_stock_threshold >= 0)
) ENGINE=InnoDB;

CREATE TABLE sales (
    sale_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    CHECK (total_amount >= 0)
) ENGINE=InnoDB;

CREATE TABLE sale_items (
    sale_item_id INT AUTO_INCREMENT PRIMARY KEY,
    sale_id INT NOT NULL,
    variant_id INT NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,

    FOREIGN KEY (sale_id)
        REFERENCES sales(sale_id),

    FOREIGN KEY (variant_id)
        REFERENCES product_variants(variant_id),

    UNIQUE (sale_id, variant_id),

    CHECK (quantity > 0),
    CHECK (unit_price >= 0)
) ENGINE=InnoDB;

CREATE TABLE inventory_adjustments (
    adjustment_id INT AUTO_INCREMENT PRIMARY KEY,
    variant_id INT NOT NULL,
    requested_by INT NOT NULL,
    reviewed_by INT,
    previous_quantity INT NOT NULL,
    reported_quantity INT NOT NULL,
    approved_quantity INT,
    reason TEXT NOT NULL,
    review_notes TEXT,
    status ENUM('pending', 'approved', 'rejected')
        NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP NULL DEFAULT NULL,

    FOREIGN KEY (variant_id)
        REFERENCES product_variants(variant_id),

    FOREIGN KEY (requested_by)
        REFERENCES users(user_id),

    FOREIGN KEY (reviewed_by)
        REFERENCES users(user_id),

    CHECK (previous_quantity >= 0),
    CHECK (reported_quantity >= 0),
    CHECK (approved_quantity >= 0)
) ENGINE=InnoDB;

CREATE TABLE overselling_attempts (
    attempt_id INT AUTO_INCREMENT PRIMARY KEY,
    variant_id INT NOT NULL,
    user_id INT NOT NULL,
    requested_quantity INT NOT NULL,
    available_quantity INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (variant_id)
        REFERENCES product_variants(variant_id),

    FOREIGN KEY (user_id)
        REFERENCES users(user_id),

    CHECK (requested_quantity > 0),
    CHECK (available_quantity >= 0),
    CHECK (requested_quantity > available_quantity)
) ENGINE=InnoDB;