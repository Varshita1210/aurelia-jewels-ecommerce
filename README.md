# Aurelia Jewels — Fine Jewelry E-Commerce Platform

> **Tagline**: *"Timeless pieces. Made to be remembered."*

A full-stack, production-ready e-commerce platform for a luxury jewelry brand, built with **React 18**, **TypeScript**, **Tailwind CSS**, **Node.js**, **Express.js**, **Prisma ORM**, and **PostgreSQL**.

---

## 🏛️ Architecture Overview

```
+---------------------------------------------------------------------------------+
|                               REACT FRONTEND                                    |
|         Vite + TypeScript + Tailwind CSS + Zustand + React Router               |
+---------------------------------------------------------------------------------+
                                        |
                          REST API Requests (/api/v1/)
                                        |
+---------------------------------------------------------------------------------+
|                               EXPRESS BACKEND                                   |
|        Node.js + Express.js + CORS + JWT + Cookie-Parser + Zod                  |
+---------------------------------------------------------------------------------+
                                        |
                                Prisma ORM Client
                                        |
+---------------------------------------------------------------------------------+
|                              POSTGRESQL DATABASE                                |
|        Relational Tables (User, Address, Product, Order, Category, etc.)         |
+---------------------------------------------------------------------------------+
```

---

## 🚀 Key Features

1. **Frontend Luxury Storefront**:
   - **Editorial Homepage**: Hero showcase, Featured Collections, Best Sellers, Brand Narrative, Craftsmanship Pillars, Customer Reviews, and Newsletter Subscription.
   - **Multi-Column Shop Catalog (`/shop`)**: Facet filtering by Category, Precious Material, Collection, Price Range (INR ₹ / USD $), Availability, and Special Edits with removable active chips.
   - **Live Global Search Modal**: Real-time live suggestions (Products, Categories, Collections) and recent search history persistence in `localStorage`.
   - **Product Detail System (`/product/:slug`)**: High-res image gallery, Lightbox zoom modal, dynamic stock urgency alerts, size/variant selection, expanding accordions, and recently viewed persistence.
2. **Customer Account Portal (`/account/*`)**:
   - Dashboard overview, Order history, Order details with visual timeline stepper (*Order Placed → Confirmed → Processing → Shipped → Delivered*), Wishlist synchronization, Address book manager, and Profile settings.
3. **Dedicated 4-Step Checkout (`/checkout`)**:
   - Contact Info, Delivery & Shipping Address selection, Payment Gateway selection (Razorpay, Stripe, Cash on Delivery), and Order Placement with database transactions & stock inventory deduction.
4. **Full-Stack Express & PostgreSQL Backend**:
   - Decoupled REST API endpoints under `/api/v1/`.
   - Prisma ORM schema with relational constraints and cascading rules.
   - Server-side inventory stock validation and database transaction rollbacks.
   - JWT authentication & Role-Based Access Control (`CUSTOMER` vs `ADMIN`).

---

## 🛠️ Project Setup & Installation

### 1. Prerequisites
- **Node.js**: v18.0 or higher
- **PostgreSQL**: v14.0 or higher (Running locally or via Docker)

### 2. Environment Configuration
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

Ensure `.env` contains valid database credentials:
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/aurelia_jewels?schema=public"
JWT_SECRET="aurelia_jwt_secret_key_2026"
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Database Migration & Seeding
Generate Prisma Client:
```bash
npm run prisma:generate
```
Run Prisma Migration:
```bash
npm run prisma:migrate
```
Seed Database with Demo Data:
```bash
npm run prisma:seed
```

---

## 🔑 Demo Development Credentials

| Role | Email | Password | Privileges |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@aurelia.com` | `Customer@123` | Shopping storefront, account portal, order history, addresses |
| **Admin** | `admin@aurelia.com` | `Admin@123` | Full access to `/admin` management portal |

---

## ⚡ Development Commands

```bash
# Start Frontend Dev Server (Vite on http://localhost:5173)
npm run dev

# Start Express Backend Server (Port 5000)
npm run server

# Run Both Frontend & Backend Concurrently
npm run dev:all

# Type Check & Lint Verification
npm run lint

# Production Build
npm run build
```
