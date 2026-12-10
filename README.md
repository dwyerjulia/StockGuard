# StockGuard POS

**A point-of-sale application that prevents overselling and helps retailers maintain accurate inventory records.**

## The Challenge

The inspiration for StockGuard POS came from my previous experience working in retail, where I frequently used Shopify and was responsible for maintaining accurate inventory records. One of the recurring problems I encountered was discrepancies in pricing and inventory caused by staff members accidentally selecting the wrong products or product variants when completing a sale. There were also many instances where products that were already sold out in the system were still being sold through the point-of-sale system.

As someone responsible for maintaining inventory, this meant that I was spending more time than necessary physically counting products, investigating discrepancies and updating inventory quantities in Shopify. I wanted to create an application that would address these problems before a transaction was completed, rather than requiring someone to correct the inventory afterwards.

Shopify's documentation explains how its inventory settings for selling out-of-stock products differ between online sales and Shopify POS. This was an important consideration when designing StockGuard's checkout restrictions.

**Industry reference:** [Shopify Help Center — Selling when out of stock](https://help.shopify.com/en/manual/inventory-and-locations/setup/selling-when-out-of-stock)

## What It Does

StockGuard POS addresses this problem through three connected interfaces:

- **Point of Sale:** Employees can search for products by name or SKU, identify specific product variants and complete purchases only when sufficient inventory is available.
- **Inventory Management:** Employees can report inventory discrepancies, but only managers can approve changes to recorded stock quantities.
- **Reports and Analytics:** Managers can review successful sales, blocked checkout items, inventory adjustments and negative inventory records.

The application uses backend validation and database transactions to prevent inventory from becoming negative, even when multiple checkout requests are submitted for the same product.

StockGuard is a standalone proof of concept inspired by Shopify POS. It is not directly integrated with Shopify and does not process real payments.

## How to Run It

StockGuard runs locally using a React frontend, an Express backend and a MySQL or MariaDB database.

Once the dependencies, database and environment variables have been configured using the installation instructions below, open two terminals.

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to access the application.

### Demonstration Accounts

| Role | Email | Password |
|---|---|---|
| Employee | employee@stockguard.com | Employee123! |
| Manager | manager@stockguard.com | Manager123! |

These accounts are intended for local demonstration purposes only.

---


## Key Features

### 1. Login and Role-Based Authentication

StockGuard provides separate employee and manager accounts, allowing 
different levels of access depending on the user's responsibilities.

Employees can complete sales and submit stock correction requests, 
while managers have additional access to inventory management, 
correction approvals and reporting.

Passwords are hashed using bcrypt, and user permissions are enforced 
on both the frontend and backend.

![StockGuard Login Page](./screenshots/login.PNG)

*The login interface provides separate employee and manager access, 
ensuring that users can only access functionality appropriate to 
their role.*

### 2. Point of Sale

The point-of-sale interface allows employees to browse products, 
search by product name or SKU, identify specific product variants 
and view available inventory before completing a purchase.

Products are categorized as in stock, low stock or out of stock. 
Employees cannot add sold-out products to their shopping cart or 
increase quantities beyond the available inventory displayed.

Inventory is checked again on the backend when a transaction is 
submitted. If any product in the shopping cart exceeds its available 
inventory, the entire transaction is blocked.

This feature directly addresses one of the problems I encountered 
while working with Shopify, where employees were able to accidentally 
sell products that were already sold out in the system.

![StockGuard Point of Sale](./screenshots/employeepos1.PNG)
![StockGuard Point of Sale](./screenshots/employeepos2.PNG)
![StockGuard Point of Sale](./screenshots/employeerequest1.PNG)
![StockGuard Point of Sale](./screenshots/employeerequest2.PNG)

*The point-of-sale interface displays individual product variants, 
pricing, available inventory and shopping cart quantities to help 
employees make more informed decisions during checkout.*

### 3. Inventory Management

The inventory management dashboard provides managers with a 
centralized location to monitor stock quantities, identify low-stock 
and sold-out products, and review inventory discrepancies.

One of the problems I encountered in my previous retail experience 
was having to repeatedly count products and update inventory records 
because of errors made during transactions.

To address this, I implemented a stock correction request system. 
Rather than allowing employees to directly modify inventory, they 
must submit the quantity they physically counted and provide a 
reason for the discrepancy.

Managers can then approve or reject the request after verifying 
the physical inventory. Each reviewed request records the employee 
who submitted it, the manager who reviewed it, the original quantity 
and the outcome of the review.

![StockGuard Inventory Management](./screenshots/inventory1.PNG)
![StockGuard Inventory Management](./screenshots/inventory2.PNG)
![StockGuard Inventory Management](./screenshots/inventory3.PNG)
![StockGuard Inventory Management](./screenshots/inventory4.PNG)

*The inventory management dashboard allows managers to monitor 
stock levels and review employee correction requests while 
maintaining accountability for inventory changes.*

### 4. Reports and Analytics

The reporting dashboard provides managers with six key measurements:

- Total revenue from simulated sales.
- Successful sales.
- Total units sold.
- Blocked checkout items.
- Approved inventory corrections.
- Negative inventory records.

The dashboard also includes a seven-day activity chart and separate 
history tables for completed sales, blocked checkout items and 
inventory adjustments.

Managers can filter historical records by date and employee. 
Blocked checkout items and inventory adjustments can also be 
filtered by product name or SKU.

I included this functionality because, in my previous experience 
maintaining inventory, identifying where discrepancies originated 
was not always straightforward. Recording blocked checkout items 
and inventory corrections gives managers additional information 
when investigating recurring inventory problems.

![StockGuard Reports and Analytics](./screenshots/reports1.PNG)
![StockGuard Reports and Analytics](./screenshots/reports2.PNG)
![StockGuard Reports and Analytics](./screenshots/reports3.PNG)
![StockGuard Reports and Analytics](./screenshots/reports4.PNG)

*The reporting dashboard allows managers to monitor sales activity, 
identify prevented overselling attempts and review the accuracy 
of recorded inventory.*

---


## Why I Built It This Way

### Preventing Errors Rather Than Correcting Them

One of the main decisions I made when developing StockGuard was to focus on preventing inventory discrepancies rather than simply identifying them after they had occurred.

Based on my previous retail experience, I knew that correcting inventory discrepancies could be a time-consuming process. Although an inventory reporting system could help identify problems, it would still require someone to investigate and correct those problems afterwards.

I chose to implement restrictions directly within the checkout process so that insufficient-stock transactions could be prevented before they affected recorded inventory.

### Frontend Validation vs. Backend Validation

Initially, the most straightforward solution was to disable the purchase button whenever a product was out of stock and restrict the quantity an employee could add to their shopping cart.

However, this would not be enough to prevent every instance of overselling. Two employees could be using separate POS terminals and both could attempt to sell the last available item before their inventory information had been updated.

To address this, I implemented inventory validation on both the frontend and backend. The frontend provides immediate feedback to employees, while the backend checks the current inventory stored in the database before allowing a transaction to be completed.

### Relational Database Design

I chose MySQL rather than a non-relational database because the application contains several types of data that are closely related to one another.

Each product can have multiple variants, each sale can contain multiple items, and each inventory adjustment must be associated with a product variant and the employees involved.

Using a relational database allowed me to establish these relationships through primary and foreign keys while using constraints to maintain accurate and consistent records.

### Database Transactions and Concurrent Purchases

One of the more complex problems involved ensuring that multiple employees could not successfully purchase the same remaining inventory.

I addressed this by using SQL transactions, row-level locking and conditional inventory updates. When a checkout request is submitted, the backend checks and locks the relevant inventory records before completing the sale.

If sufficient inventory is not available for every product in the shopping cart, the transaction is rolled back. This prevents incomplete sales and ensures that inventory is not deducted for an unsuccessful transaction.

### Manager Approval Rather Than Employee Overrides

I also had to consider situations where the physical inventory was higher than the quantity recorded in the system.

Allowing employees to override inventory restrictions would make it possible to bypass the main safeguard I had implemented. However, completely preventing employees from reporting inventory discrepancies would make the application less practical in a retail environment.

I decided to implement a manager-approved stock correction system. This allows employees to report legitimate discrepancies while ensuring that inventory changes are reviewed, authorized and recorded.

---

## Technologies Used

| Technology | How It Was Used |
|---|---|
| React | Reusable frontend components and application state |
| TypeScript | Typed data structures, component properties and frontend logic |
| JavaScript | Backend validation and business logic |
| HTML5 | Application structure |
| CSS3 | Responsive layouts and visual styling |
| Vite | Frontend development and build tooling |
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| MySQL / MariaDB | Relational database design and inventory management |
| mysql2 | Database connectivity and SQL transactions |
| bcrypt | Password hashing |
| express-session | Session-based authentication |
| React Router | Navigation and protected application routes |
| Recharts | Reporting and data visualization |
| PowerShell | API and system testing |
| Git and GitHub | Version control and documentation |

## Application Architecture

StockGuard uses a three-tier architecture that separates the user interface, application logic and database.

```mermaid
flowchart TD
    A[Employee] --> C
    B[Manager] --> C

    C[React and TypeScript Frontend]

    C <-->|HTTP and JSON| D[Node.js and Express REST API]

    D --> E[Authentication and Authorization]
    D --> F[Checkout Validation]
    D --> G[Inventory Corrections]
    D --> H[Reporting]

    E --> I[(MySQL Database)]
    F --> I
    G --> I
    H --> I
```

The frontend is responsible for displaying information and receiving user input. The backend processes requests, validates inventory and enforces employee and manager permissions. The database stores application records and maintains relationships between products, users, sales and inventory adjustments.

Separating these responsibilities allows the application to be maintained and expanded without requiring every part of the system to be rewritten.

## Database Design

The application uses seven relational database tables.

| Table | Purpose |
|---|---|
| users | Stores employee and manager accounts |
| products | Stores general product information and pricing |
| product_variants | Stores individual SKUs, sizes, colours and inventory quantities |
| sales | Records completed checkout transactions |
| sale_items | Records individual items included in each transaction |
| inventory_adjustments | Records stock correction requests and manager decisions |
| overselling_attempts | Records checkout items that exceeded available inventory |

### Entity Relationship Diagram

```mermaid
erDiagram
    PRODUCTS ||--o{ PRODUCT_VARIANTS : contains
    USERS ||--o{ SALES : completes
    SALES ||--|{ SALE_ITEMS : contains
    PRODUCT_VARIANTS ||--o{ SALE_ITEMS : purchased
    PRODUCT_VARIANTS ||--o{ INVENTORY_ADJUSTMENTS : corrected
    USERS ||--o{ INVENTORY_ADJUSTMENTS : requests
    USERS o|--o{ INVENTORY_ADJUSTMENTS : reviews
    PRODUCT_VARIANTS ||--o{ OVERSELLING_ATTEMPTS : blocked
    USERS ||--o{ OVERSELLING_ATTEMPTS : attempts
```

The database uses foreign keys, unique constraints and quantity restrictions to maintain data integrity. Checkout transactions also use conditional updates to prevent inventory from being reduced below zero.

---

## Installation and Setup

### Prerequisites

- Node.js and npm
- MySQL or MariaDB
- Git
- XAMPP and phpMyAdmin (optional)

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate into the cloned project folder.

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file inside the backend directory using `.env.example` as a reference.

```env
PORT=3000
FRONTEND_URL=http://localhost:5173

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=stockguard

SESSION_SECRET=replace_with_a_secure_random_value
```

Update the database connection settings to match your local environment.

Generate a random session secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the generated value into `SESSION_SECRET`.

The actual `.env` file should not be committed to version control.

### 4. Initialize the Database

Start MySQL or MariaDB.

Using phpMyAdmin or another SQL client, execute the following files in order against a fresh database:

1. `database/schema.sql`
2. `database/seed.sql`

These scripts create the database tables and insert eight sample products with 23 individual product variants.

### 5. Create Demonstration Accounts

From the backend directory, run:

```bash
node scripts/seedUsers.js
```

This creates the employee and manager demonstration accounts with hashed passwords.

### 6. Start the Backend

```bash
npm run dev
```

The backend will be available at:

http://localhost:3000

### 7. Install Frontend Dependencies

Open a separate terminal and navigate to the frontend directory.

```bash
npm install
```

### 8. Start the Frontend

```bash
npm run dev
```

The application will be available at:

http://localhost:5173

---

## API Endpoints

### Authentication

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Authenticated |
| GET | /api/auth/me | Authenticated |

### Products and Inventory

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/products | Authenticated |
| GET | /api/products/:id | Authenticated |
| GET | /api/variants | Authenticated |
| GET | /api/variants/:id | Authenticated |
| GET | /api/inventory | Manager |

### Sales

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/sales | Authenticated |
| GET | /api/sales | Manager |
| GET | /api/sales/:id | Manager |

### Inventory Corrections

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/corrections | Authenticated |
| GET | /api/corrections | Manager |
| PATCH | /api/corrections/:id/approve | Manager |
| PATCH | /api/corrections/:id/reject | Manager |

### Reporting

| Method | Endpoint | Access |
|---|---|---|
| GET | /api/reports/summary | Manager |
| GET | /api/reports/daily | Manager |
| GET | /api/reports/blocked-sales | Manager |
| GET | /api/reports/adjustments | Manager |

## Testing and Data Integrity

The system testing plan was developed around the types of errors that could occur in a real retail environment.

| Test Scenario | Expected Behaviour |
|---|---|
| Employee purchases an available product | Sale completes and inventory decreases |
| Employee attempts to purchase a sold-out product | Checkout is blocked with HTTP 409 |
| Requested quantity exceeds available inventory | Checkout is blocked with HTTP 409 |
| Cart contains available and unavailable products | Entire transaction is rolled back |
| Two employees attempt to purchase the last available item | Only one transaction succeeds |
| Employee submits an invalid quantity | Request is rejected with HTTP 400 |
| Employee attempts to access manager functionality | Request is rejected with HTTP 403 |
| Manager attempts to approve the same request twice | Second approval is rejected |
| Employee submits a stock correction | Inventory remains unchanged until approval |
| Database receives a negative inventory update | Database constraint rejects the update |

Additional testing covers authentication, sale totals, inventory adjustment records, reporting filters and responsive layouts.

Detailed testing procedures and verified results are available in [TESTING.md](docs/TESTING.md).

---

## Project Structure

```text
StockGuard/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── types/
│   └── package.json
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── queries.sql
├── docs/
│   └── TESTING.md
├── screenshots/
├── .gitignore
└── README.md
```

## Current Limitations

StockGuard was developed as a standalone portfolio project rather than a production-ready retail application.

- It does not currently connect to Shopify's APIs.
- Transactions simulate purchases rather than processing real payments.
- Inventory is managed for a single store location.
- The application does not independently detect pricing discrepancies or prevent every instance of an employee selecting the wrong product.
- Reporting filters are applied to retrieved history records rather than directly through database queries.
- Summary statistics represent all-time activity, while the activity chart displays the last seven days.
- Authentication uses local development session storage.

## Future Improvements

If I had more time to continue developing StockGuard, one of my main priorities would be integrating the application with Shopify so that inventory could be synchronized between online and in-person purchases.

I would also like to introduce barcode scanning and price verification functionality. These features would help address another problem I encountered in retail, where employees would accidentally select the wrong product or product variant during a transaction, resulting in discrepancies in pricing and inventory.

Other improvements would include:

- Multi-location inventory management.
- Automated low-stock notifications.
- Inventory discrepancy and pricing alerts.
- More advanced reporting and export functionality.
- Server-side filtering and pagination.
- Automated integration and concurrency testing.
- Persistent session storage and additional production security measures.

## About the Developer

**Julia Dwyer**

Computer Programming and Analysis Student  
St. Lawrence College

Before beginning my Computer Programming and Analysis program, I gained professional experience working in retail and using Shopify to manage products, inventory and customer orders.

When deciding what to build for this project, I wanted to combine my interest in web development and database management with a problem I had personally encountered in a previous workplace.

StockGuard gave me the opportunity to apply the technical skills I have developed throughout my program to a practical business problem. Through developing this application, I was able to gain more experience with full-stack development, relational database design, REST APIs, authentication and the importance of maintaining accurate data throughout an application.