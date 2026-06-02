# Inventory and Order Management System

Simple full-stack assignment project with React, FastAPI, PostgreSQL, Docker and Docker Compose.

## Features

- Product management: add, list, view, update and delete products.
- Customer management: add, list, view and delete customers.
- Order management: create orders, view orders, view order details and cancel orders.
- Inventory tracking: stock is reduced when an order is created and restored when an order is cancelled.
- Dashboard: total products, customers, orders and low stock products.
- Validation and error handling for duplicate SKU, duplicate email, negative stock and insufficient inventory.

## Tech Stack

- Frontend: React with Vite
- Backend: Python FastAPI
- Database: PostgreSQL
- Containerization: Docker
- Orchestration: Docker Compose

## Project Structure

```text
.
├── backend
│   ├── app
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── routers
│   │       ├── products.py
│   │       ├── customers.py
│   │       ├── orders.py
│   │       └── dashboard.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend
│   ├── src
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── styles.css
│   │   └── components
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── .env.example
```

## Run With Docker Compose

1. Copy the environment file.

```bash
cp .env.example .env
```

2. Start the full application.

```bash
docker compose up --build
```

3. Open the application.

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Backend API Endpoints

### Products

- `POST /products`
- `GET /products`
- `GET /products/{id}`
- `PUT /products/{id}`
- `DELETE /products/{id}`

### Customers

- `POST /customers`
- `GET /customers`
- `GET /customers/{id}`
- `DELETE /customers/{id}`

### Orders

- `POST /orders`
- `GET /orders`
- `GET /orders/{id}`
- `DELETE /orders/{id}`

### Dashboard

- `GET /dashboard/summary`

## Local Development Without Docker

Backend:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn app.main:app --reload
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

For local development, PostgreSQL must be running and `DATABASE_URL` in `backend/.env` must point to it.

## Deployment Notes

Backend can be deployed on Render, Railway or Fly.io.

Required backend environment variables:

```text
DATABASE_URL=postgresql+psycopg2://USER:PASSWORD@HOST:PORT/DATABASE
CORS_ORIGINS=https://your-frontend-domain.vercel.app
```

Frontend can be deployed on Vercel or Netlify.

Required frontend environment variable:

```text
VITE_API_URL=https://your-backend-url.onrender.com
```

## Docker Hub Backend Image

Build and push the backend image:

```bash
docker build -t your-dockerhub-username/inventory-backend:latest ./backend
docker push your-dockerhub-username/inventory-backend:latest
```

Submit this link format after pushing:

```text
https://hub.docker.com/r/your-dockerhub-username/inventory-backend
```

## Submission Checklist

- GitHub repository link
- Docker Hub backend image link
- Live frontend deployment URL
- Live backend API URL
