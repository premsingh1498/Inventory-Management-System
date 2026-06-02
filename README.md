# Inventory and Order Management System

This is a full-stack inventory and order management application for managing products, customers, orders, and inventory stock.

The project includes a React frontend, a FastAPI backend, PostgreSQL database support, and Docker-based container configuration.

## Project Summary

- Manage product records with SKU, price, and stock quantity.
- Manage customer records with name, email, and phone number.
- Create customer orders using available product inventory.
- Automatically reduce stock when an order is created.
- Restore stock when an order is cancelled.
- Show dashboard statistics for products, customers, orders, and low-stock products.
- Validate duplicate SKUs, duplicate customer emails, negative stock, and insufficient inventory.

## Technology Stack

- Frontend: React with Vite
- Backend: Python FastAPI
- Database: PostgreSQL
- ORM: SQLAlchemy
- Validation: Pydantic
- Containerization: Docker
- Orchestration: Docker Compose
- Frontend web server in container: Nginx

## Project Structure

```text
.
|-- .dockerignore
|-- .env.example
|-- .gitignore
|-- docker-compose.yml
|-- PROJECT_DETAILS.md
|-- README.md
|-- backend
|   |-- .dockerignore
|   |-- .env.example
|   |-- Dockerfile
|   |-- requirements.txt
|   `-- app
|       |-- __init__.py
|       |-- database.py
|       |-- main.py
|       |-- models.py
|       |-- schemas.py
|       `-- routers
|           |-- __init__.py
|           |-- customers.py
|           |-- dashboard.py
|           |-- orders.py
|           `-- products.py
`-- frontend
    |-- .dockerignore
    |-- Dockerfile
    |-- index.html
    |-- nginx.conf
    |-- package-lock.json
    |-- package.json
    `-- src
        |-- App.jsx
        |-- api.js
        |-- main.jsx
        |-- styles.css
        `-- components
            |-- CustomerSection.jsx
            |-- Dashboard.jsx
            |-- Message.jsx
            |-- OrderSection.jsx
            `-- ProductSection.jsx
```

## Main Application Modules

### Backend

- `backend/app/main.py`: FastAPI application setup, CORS configuration, router registration, and startup database table creation.
- `backend/app/database.py`: Environment settings, SQLAlchemy engine, session factory, and database dependency.
- `backend/app/models.py`: SQLAlchemy models for products, customers, orders, and order items.
- `backend/app/schemas.py`: Pydantic request and response schemas.
- `backend/app/routers/products.py`: Product API endpoints.
- `backend/app/routers/customers.py`: Customer API endpoints.
- `backend/app/routers/orders.py`: Order API endpoints and stock update logic.
- `backend/app/routers/dashboard.py`: Dashboard summary API endpoint.

### Frontend

- `frontend/src/main.jsx`: React entry point.
- `frontend/src/App.jsx`: Main tab-based application layout.
- `frontend/src/api.js`: Shared API request helper and backend URL configuration.
- `frontend/src/components/Dashboard.jsx`: Dashboard totals and low-stock product list.
- `frontend/src/components/ProductSection.jsx`: Product management UI.
- `frontend/src/components/CustomerSection.jsx`: Customer management UI.
- `frontend/src/components/OrderSection.jsx`: Order creation, listing, details, and cancellation UI.
- `frontend/src/components/Message.jsx`: Shared status and error message component.
- `frontend/nginx.conf`: Nginx configuration for serving the built frontend container.

## Features

### Product Management

- Add products.
- View product list.
- Update product details.
- Delete products when they are not linked to orders.
- Enforce unique product SKUs.
- Prevent negative stock quantity.

### Customer Management

- Add customers.
- View customer list.
- Delete customers when they are not linked to orders.
- Enforce unique customer emails.

### Order Management

- Create orders for existing customers.
- Add one or more products to an order.
- Calculate line totals and full order total.
- Reduce product stock after successful order creation.
- Prevent order creation when inventory is insufficient.
- View order details.
- Cancel orders and restore product stock.

### Dashboard

- Total products count.
- Total customers count.
- Total orders count.
- Low-stock product list.
- Products with quantity `<= 5` are treated as low stock.

## Backend API Summary

### Health

- `GET /`
- `GET /health`

### Products

- `POST /products`
- `GET /products`
- `GET /products/{product_id}`
- `PUT /products/{product_id}`
- `DELETE /products/{product_id}`

### Customers

- `POST /customers`
- `GET /customers`
- `GET /customers/{customer_id}`
- `DELETE /customers/{customer_id}`

### Orders

- `POST /orders`
- `GET /orders`
- `GET /orders/{order_id}`
- `DELETE /orders/{order_id}`

### Dashboard

- `GET /dashboard/summary`

## Database Tables

### Products

- `id`
- `name`
- `sku`
- `price`
- `quantity`

### Customers

- `id`
- `full_name`
- `email`
- `phone`

### Orders

- `id`
- `customer_id`
- `total_amount`
- `created_at`

### Order Items

- `id`
- `order_id`
- `product_id`
- `quantity`
- `unit_price`
- `line_total`

## Business Rules

- Product SKUs are stored in uppercase.
- Product SKU must be unique.
- Customer emails are stored in lowercase.
- Customer email must be unique.
- Product price must be greater than zero.
- Product quantity cannot be negative.
- Orders must contain at least one item.
- Requested order quantity must not exceed available product stock.
- Creating an order reduces inventory.
- Cancelling an order restores inventory.
- Products already used in orders cannot be deleted.
- Customers with existing orders cannot be deleted.

## Configuration Files

- `.env.example`: Root environment example for Docker Compose.
- `backend/.env.example`: Backend environment example for local backend configuration.
- `.gitignore`: Prevents secrets, dependencies, build outputs, caches, and editor files from being committed.
- `.dockerignore`: Excludes unnecessary files from Docker build context.
- `docker-compose.yml`: Defines PostgreSQL, backend, and frontend services.
