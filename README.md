# EazyCart — Full-Stack E-Commerce App (MERN)

A clean, college-ready full-stack E-Commerce application built with **MongoDB Atlas**, **Express.js**, **React (Vite)**, and **Node.js**, featuring **separate Customer and Admin authentication portals** and full CRUD functionality.

---

## Features

### Customer Storefront
- Separate Customer registration & login (`/login`, `/register`) secured with `bcryptjs` + JWT
- Browse products, search by keyword, filter by category & price range, and sort by price
- Product detail pages with real-time stock status
- Persistent Shopping Cart (add, update quantity, remove items) with **server-side total calculation**
- Order checkout with **stock verification** and **automatic inventory reduction**
- Order history page (`/orders`) showing live status (`Pending`, `Processing`, `Shipped`, `Delivered`, `Cancelled`)

### Separate Admin Portal (`/admin/login`)
- Dedicated Admin login & invite-code-protected Admin sign-up (customers cannot log into `/admin/login` and admins are kept separate from customer login)
- **EazyCart Dashboard** (`/admin/dashboard`): Total Revenue, Total Orders, Active Products, Pending Orders, Recent Orders, and Low-Stock Inventory Alerts
- **Products CRUD** (`/admin/products`): Create, view, search, edit, and delete products
- **Orders Management** (`/admin/orders`): View all customer orders, filter by status, update order status, or delete orders
- **Customers View** (`/admin/customers`): View customer accounts, order counts, and total spend

---

## Project Structure

```text
E_Commerce/
├── backend/
│   ├── config/db.js
│   ├── middleware/authMiddleware.js
│   ├── models/ (User.js, Product.js, Cart.js, Order.js)
│   ├── routes/ (authRoutes.js, productRoutes.js, cartRoutes.js, orderRoutes.js, adminRoutes.js)
│   ├── seed.js
│   ├── server.js
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   └── pages/
│   ├── vercel.json
│   └── .env.example
└── render.yaml
```

---

## Local Setup

### 1. MongoDB Atlas Setup
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and copy your connection string (`mongodb+srv://...`).
3. Under **Network Access**, allow your IP (or `0.0.0.0/0` so Render can connect).

### 2. Run Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MONGODB_URI and JWT_SECRET
npm run seed   # Populates sample products, demo admin, and demo customers
npm run dev
```

Demo accounts created by `npm run seed`:
- **Admin**: `admin@eazycart.com` / `Admin@123` (sign in at `/admin/login`)
- **Customer**: `priya@example.com` / `Customer@123` (sign in at `/login`)

### 3. Run Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

---

## Deployment Guide

### Deploy Backend on Render
1. Push this repository to GitHub.
2. In Render, click **New → Web Service** (or use **Blueprint** with `render.yaml`).
3. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: Any long random secret string
   - `CLIENT_URL`: Your Vercel frontend URL (e.g. `https://eazycart-shop.vercel.app`, or comma-separated `http://localhost:5173,https://eazycart-shop.vercel.app`)
   - `ADMIN_INVITE_CODE`: e.g. `EAZY-ADMIN-2026`
5. Note your Render URL, e.g. `https://eazycart-ecommerce-api.onrender.com`.

### Deploy Frontend on Vercel
1. In Vercel, click **Add New → Project** and import your GitHub repo.
2. Set **Root Directory** to `frontend` (Framework Preset: **Vite**).
3. Add Environment Variable:
   - `VITE_API_URL`: `https://eazycart-ecommerce-api.onrender.com/api`
4. Deploy! (`frontend/vercel.json` is already included so React Router routes work on refresh.)

---

## API Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| POST | `/api/auth/register` | Public | Register customer |
| POST | `/api/auth/login` | Public | Customer login |
| POST | `/api/auth/admin/login` | Public | Separate Admin login |
| POST | `/api/auth/admin/register` | Invite Code | Register admin |
| GET | `/api/auth/me` | Auth | Current user profile |
| GET | `/api/products` | Public | List, search & filter products |
| GET | `/api/products/:id` | Public | Product details |
| POST | `/api/products` | Admin | Create product |
| PUT | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Delete product |
| GET | `/api/cart` | Customer | View cart + server total |
| POST | `/api/cart` | Customer | Add item to cart |
| PUT | `/api/cart/:productId` | Customer | Update item quantity |
| DELETE | `/api/cart/:productId` | Customer | Remove item from cart |
| POST | `/api/orders` | Customer | Place order & reduce stock |
| GET | `/api/orders/my-orders` | Customer | View own orders |
| GET | `/api/orders` | Admin | View all orders |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |
| DELETE | `/api/orders/:id` | Admin | Delete order |
| GET | `/api/admin/stats` | Admin | Dashboard stats & alerts |
| GET | `/api/admin/customers` | Admin | List customers |
