import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { ENV } from './config/env.js';
import { errorHandler } from './utils/errors.js';

import { getProducts, getProductBySlug, getCategories, getCollections } from './controllers/productController.js';
import { register, login, logout, getMe } from './controllers/authController.js';
import { createOrder, getOrders, getOrderById } from './controllers/orderController.js';
import { requireAuth, requireAdmin, AuthenticatedRequest } from './middleware/authMiddleware.js';

const app = express();

// Middleware
app.use(cors({
  origin: [ENV.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

// 1. Health Check
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: ENV.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// 2. Authentication APIs
app.post('/api/v1/auth/register', register);
app.post('/api/v1/auth/login', login);
app.post('/api/v1/auth/logout', logout);
app.get('/api/v1/auth/me', requireAuth as any, getMe as any);

// 3. Catalog & Products APIs
app.get('/api/v1/products', getProducts);
app.get('/api/v1/products/:slug', getProductBySlug);
app.get('/api/v1/categories', getCategories);
app.get('/api/v1/collections', getCollections);

// 4. Order APIs
app.post('/api/v1/orders', createOrder as any);
app.get('/api/v1/orders', requireAuth as any, getOrders as any);
app.get('/api/v1/orders/:id', getOrderById);

// 5. Admin Portal Protection APIs
app.get('/api/v1/admin/dashboard', requireAuth as any, requireAdmin as any, (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    message: 'Welcome to Aurelia Jewels Admin Portal',
    user: req.user,
  });
});

// Global Error Handler
app.use(errorHandler);

export default app;
