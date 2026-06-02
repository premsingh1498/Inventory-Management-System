# Inventory and Order Management System - Project Details

## Project Overview

This project is a simple full-stack inventory and order management application. It uses a React frontend, a FastAPI backend, PostgreSQL for persistence, and Docker Compose to run all services together.

The application supports:

- Product creation, listing, editing, viewing, and deletion.
- Customer creation, listing, viewing, and deletion.
- Order creation, listing, detail viewing, and cancellation.
- Inventory tracking when orders are created or cancelled.
- Dashboard counts for products, customers, orders, and low-stock products.
- Validation for duplicate SKUs, duplicate emails, negative stock, and insufficient inventory.

## Technology Stack

- Frontend: React with Vite
- Backend: Python FastAPI
- Database: PostgreSQL
- ORM: SQLAlchemy
- Validation: Pydantic
- Containerization: Docker
- Orchestration: Docker Compose
- Web server for production frontend container: Nginx

## Current Project Structure

```text
.
|-- .dockerignore
|-- .env
|-- .gitignore
|-- docker-compose.yml
|-- README.md
|-- PROJECT_DETAILS.md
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

## Important Files

- `docker-compose.yml`: Runs PostgreSQL, FastAPI backend, and React/Nginx frontend together.
- `.env`: Provides Docker Compose variables for database credentials, CORS, and frontend API URL.
- `backend/app/main.py`: Creates the FastAPI app, configures CORS, creates database tables at startup, and registers routers.
- `backend/app/database.py`: Loads backend settings, creates the SQLAlchemy engine, session factory, and database dependency.
- `backend/app/models.py`: Defines database tables for products, customers, orders, and order items.
- `backend/app/schemas.py`: Defines request and response validation models.
- `backend/app/routers/*.py`: Contains API endpoints for products, customers, orders, and dashboard.
- `frontend/src/api.js`: Defines the API base URL and shared request helper.
- `frontend/src/App.jsx`: Main React app with tabs for Dashboard, Products, Customers, and Orders.
- `frontend/src/components/*.jsx`: UI sections for each application feature.

## Environment Variables

Root `.env` variables used by Docker Compose:

```text
POSTGRES_USER=inventory_user
POSTGRES_PASSWORD=change_this_password
POSTGRES_DB=inventory_db
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
VITE_API_URL=http://localhost:8000
```

Backend local development variables, based on `backend/.env.example`:

```text
DATABASE_URL=postgresql+psycopg2://inventory_user:change_this_password@localhost:5432/inventory_db
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

For deployment, change the password and use real hosted database/backend/frontend URLs.

## How To Run With Docker Compose

Prerequisites:

- Docker Desktop installed and running.

Steps:

```bash
docker compose up --build
```

Open these URLs:

- Frontend: http://localhost:3000
- Backend API root: http://localhost:8000
- Backend health check: http://localhost:8000/health
- Swagger API documentation: http://localhost:8000/docs

To stop the application:

```bash
docker compose down
```

To stop the application and remove the PostgreSQL volume:

```bash
docker compose down -v
```

Use `docker compose down -v` only when you want to delete local database data.

## How To Run Locally Without Docker

Prerequisites:

- Python 3.12 or compatible Python 3 version.
- Node.js 20 or compatible Node.js version.
- PostgreSQL running locally.
- A database matching the `DATABASE_URL` value.

Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Backend URL:

- http://localhost:8000
- http://localhost:8000/docs

Frontend:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

- http://localhost:5173

For local development, make sure `backend/.env` contains a working `DATABASE_URL`, and make sure the frontend can reach the backend API. By default, the frontend uses `http://localhost:8000`.

## Normal Application Usage Flow

1. Start the application using Docker Compose or local development commands.
2. Open the frontend in the browser.
3. Go to Products and add products with name, SKU, price, and quantity.
4. Go to Customers and add customers with full name, email, and phone number.
5. Go to Orders, select a customer, add one or more products, and create an order.
6. Check that product stock is reduced after order creation.
7. Open Dashboard to view totals and low-stock products.
8. Cancel an order if needed; the backend restores the cancelled order quantity back to product stock.

## Backend API Endpoints

Health and root:

- `GET /`
- `GET /health`

Products:

- `POST /products`: Create product.
- `GET /products`: List products.
- `GET /products/{product_id}`: Get one product.
- `PUT /products/{product_id}`: Update product.
- `DELETE /products/{product_id}`: Delete product if it is not used in orders.

Customers:

- `POST /customers`: Create customer.
- `GET /customers`: List customers.
- `GET /customers/{customer_id}`: Get one customer.
- `DELETE /customers/{customer_id}`: Delete customer if the customer has no orders.

Orders:

- `POST /orders`: Create order and reduce product stock.
- `GET /orders`: List orders.
- `GET /orders/{order_id}`: Get order details.
- `DELETE /orders/{order_id}`: Cancel order and restore product stock.

Dashboard:

- `GET /dashboard/summary`: Get total counts and low-stock products.

## Database Tables

Products:

- `id`
- `name`
- `sku`
- `price`
- `quantity`

Customers:

- `id`
- `full_name`
- `email`
- `phone`

Orders:

- `id`
- `customer_id`
- `total_amount`
- `created_at`

Order items:

- `id`
- `order_id`
- `product_id`
- `quantity`
- `unit_price`
- `line_total`

Tables are created automatically when the FastAPI app starts. This project does not currently include migration tooling such as Alembic.

## Business Rules

- Product SKU is normalized to uppercase and must be unique.
- Customer email is normalized to lowercase and must be unique.
- Product quantity cannot be negative.
- Product price must be greater than zero.
- Orders must include at least one item.
- Orders cannot be created if requested quantity is greater than available stock.
- Creating an order reduces product inventory.
- Cancelling an order restores product inventory.
- Products used in orders cannot be deleted.
- Customers with orders cannot be deleted.
- Products with quantity `<= 5` are shown as low-stock products on the dashboard.

## Frontend Screens

Dashboard:

- Shows total products, total customers, total orders, and low-stock count.
- Lists low-stock products.

Products:

- Add product.
- Edit product.
- Delete product.
- List all products.

Customers:

- Add customer.
- Delete customer.
- List all customers.

Orders:

- Select customer.
- Add product items to an order.
- Create order.
- List orders.
- View order details.
- Cancel order and restore inventory.

## Docker Services

`db`:

- Uses `postgres:16-alpine`.
- Exposes PostgreSQL on port `5432`.
- Stores data in the `postgres_data` Docker volume.

`backend`:

- Builds from `backend/Dockerfile`.
- Runs FastAPI using Uvicorn.
- Exposes port `8000`.
- Waits for the database health check before starting.

`frontend`:

- Builds from `frontend/Dockerfile`.
- Builds the Vite app and serves it through Nginx.
- Exposes the app on port `3000`.

## Deployment Notes

Backend can be deployed on platforms such as Render, Railway, or Fly.io.

Backend environment variables:

```text
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:PORT/DATABASE
CORS_ORIGINS=https://your-frontend-domain.example
```

Frontend can be deployed on platforms such as Vercel or Netlify.

Frontend environment variable:

```text
VITE_API_URL=https://your-backend-url.example
```

For production, update CORS so the backend allows the deployed frontend domain.

## Useful Commands

Build and run all services:

```bash
docker compose up --build
```

Run services in the background:

```bash
docker compose up --build -d
```

Show container logs:

```bash
docker compose logs
```

Show backend logs:

```bash
docker compose logs backend
```

Stop services:

```bash
docker compose down
```

Build frontend locally:

```bash
cd frontend
npm run build
```

Run backend locally:

```bash
cd backend
uvicorn app.main:app --reload
```

## Submission Checklist

- GitHub repository link.
- Docker Hub backend image link.
- Live frontend deployment URL.
- Live backend API URL.

## Notes

- The project includes root `.env.example` for Docker Compose setup and `backend/.env.example` for backend-only local setup.
- The root `.env` is ignored by Git through `.gitignore`; upload `.env.example`, not `.env`.
- Change default credentials before deployment.
- Keep `DATABASE_URL`, `CORS_ORIGINS`, and `VITE_API_URL` aligned when changing ports or deployment URLs.
