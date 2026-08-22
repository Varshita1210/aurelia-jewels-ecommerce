# Aurelia Jewels REST API Documentation

**Base API URL**: `http://localhost:5000/api/v1`

---

## 1. Health & Server Status

### GET `/api/v1/health`
- **Auth**: Public
- **Description**: Verifies backend server health and PostgreSQL connectivity status.
- **Response**:
```json
{
  "status": "ok",
  "environment": "development",
  "timestamp": "2026-08-22T23:55:00.000Z"
}
```

---

## 2. Authentication APIs

### POST `/api/v1/auth/register`
- **Auth**: Public
- **Request Body**:
```json
{
  "firstName": "Eleanor",
  "lastName": "Vance",
  "email": "customer@aurelia.com",
  "password": "Customer@123",
  "phone": "+1 (555) 234-5678"
}
```
- **Response**:
```json
{
  "success": true,
  "data": {
    "user": { "id": "usr-1", "email": "customer@aurelia.com", "role": "CUSTOMER" },
    "token": "jwt-token-string"
  }
}
```

### POST `/api/v1/auth/login`
- **Auth**: Public
- **Request Body**:
```json
{
  "email": "customer@aurelia.com",
  "password": "Customer@123"
}
```

### GET `/api/v1/auth/me`
- **Auth**: Bearer Token / Cookie (`requireAuth`)
- **Response**: Returns authenticated user profile & addresses.

---

## 3. Product Catalog APIs

### GET `/api/v1/products`
- **Auth**: Public
- **Query Parameters**:
  - `category`: `necklaces,rings`
  - `collection`: `bridal-wedding`
  - `material`: `18K Gold`
  - `minPrice`: `300`
  - `maxPrice`: `600`
  - `search`: `diamond`
  - `sort`: `price-low` | `price-high` | `newest` | `bestselling`
- **Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "prod-1",
      "name": "Aurora Diamond Necklace",
      "slug": "aurora-diamond-necklace",
      "price": 1250,
      "sku": "AUR-NCK-001",
      "stock": 8,
      "categoryName": "Necklaces"
    }
  ],
  "meta": { "total": 20, "page": 1, "limit": 50 }
}
```

### GET `/api/v1/products/:slug`
- **Auth**: Public
- **Response**: Returns detailed product info with images, variants, and customer reviews.

### GET `/api/v1/categories`
- **Auth**: Public
- **Response**: List of active jewelry categories.

### GET `/api/v1/collections`
- **Auth**: Public
- **Response**: List of curated jewelry collections.

---

## 4. Order & Checkout APIs

### POST `/api/v1/orders`
- **Auth**: Public / Authenticated
- **Request Body**:
```json
{
  "contactInformation": {
    "firstName": "Eleanor",
    "lastName": "Vance",
    "email": "customer@aurelia.com",
    "phone": "+1 (555) 234-5678"
  },
  "shippingAddress": {
    "name": "Eleanor Vance",
    "phone": "+1 (555) 234-5678",
    "street": "742 Fifth Avenue, Apt 12B",
    "city": "New York",
    "state": "NY",
    "postalCode": "10019",
    "country": "United States"
  },
  "deliveryMethod": {
    "id": "standard",
    "name": "Standard Insured Delivery",
    "estimatedDays": "5–7 business days",
    "price": 0
  },
  "paymentMethod": "Razorpay",
  "items": [
    { "productId": "prod-1", "quantity": 1, "selectedSize": "18 inch" }
  ]
}
```
- **Response**:
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "id": "ord-123",
    "orderNumber": "AUR-20260822-4821",
    "status": "Confirmed",
    "total": 1181.25
  }
}
```

### GET `/api/v1/orders`
- **Auth**: Bearer Token (`requireAuth`)
- **Response**: List of user orders.

---

## 5. Admin Portal Protection APIs

### GET `/api/v1/admin/dashboard`
- **Auth**: Bearer Token (`requireAuth` + `requireAdmin`)
- **Response**: Restrictive 403 Forbidden for CUSTOMER role; 200 OK for ADMIN role.
