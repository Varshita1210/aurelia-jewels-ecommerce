import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ENV } from './config/env.js';
import { errorHandler } from './utils/errors.js';

import { getProducts, getProductBySlug, getCategories, getCollections } from './controllers/productController.js';
import { register, login, logout, getMe } from './controllers/authController.js';
import { createOrder, getOrders, getOrderById } from './controllers/orderController.js';
import { requireAuth, requireAdmin } from './middleware/authMiddleware.js';
import * as seoController from './controllers/seoController.js';

const app = express();

// 1. Helmet HTTP Security Headers (Configured for Cloudinary & Razorpay Scripts)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", 'https://checkout.razorpay.com'],
        frameSrc: ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://res.cloudinary.com', 'https://images.unsplash.com'],
        connectSrc: ["'self'", 'https://api.razorpay.com', 'https://lumberjack.razorpay.com'],
      },
    },
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// 2. Strict Origin CORS Config
app.use(
  cors({
    origin: [ENV.FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// 3. Express Rate Limiters
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: { success: false, message: 'Too many authentication attempts. Please try again in 15 minutes.' },
});

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Too many payment requests. Please try again shortly.' },
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: 'Rate limit exceeded. Please try again later.' },
});

app.use('/api/v1', apiLimiter);

// SEO Public Routes
app.get('/sitemap.xml', seoController.getSitemapXml);
app.get('/robots.txt', seoController.getRobotsTxt);

// Health Check
app.get('/api/v1/health', (req, res) => {
  res.json({
    status: 'ok',
    environment: ENV.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// Authentication APIs (Rate Limited)
app.post('/api/v1/auth/register', authLimiter, register);
app.post('/api/v1/auth/login', authLimiter, login);
app.post('/api/v1/auth/logout', logout);
app.get('/api/v1/auth/me', requireAuth as any, getMe as any);

// Catalog & Products APIs
app.get('/api/v1/products', getProducts);
app.get('/api/v1/products/:slug', getProductBySlug);
app.get('/api/v1/categories', getCategories);
app.get('/api/v1/collections', getCollections);

// Order APIs
app.post('/api/v1/orders', createOrder as any);
app.get('/api/v1/orders', requireAuth as any, getOrders as any);
app.get('/api/v1/orders/:id', getOrderById);

import multer from 'multer';
import * as adminController from './controllers/adminController.js';
import * as adminOrderController from './controllers/adminOrderController.js';
import * as adminCustomerController from './controllers/adminCustomerController.js';
import * as couponController from './controllers/couponController.js';
import * as reviewController from './controllers/reviewController.js';
import * as contentController from './controllers/contentController.js';
import * as mediaController from './controllers/mediaController.js';
import * as paymentController from './controllers/paymentController.js';

// Configure Multer for In-Memory Buffer Processing
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB limit
});

// Public Customer & Payment APIs
app.post('/api/v1/coupons/validate', couponController.validateCoupon);
app.post('/api/v1/products/:productId/reviews', requireAuth as any, reviewController.submitReview as any);
app.get('/api/v1/products/:productId/reviews', reviewController.getPublicProductReviews);
app.get('/api/v1/content/home', contentController.getPublicHomeContent);

// Razorpay Payment Endpoints (Rate Limited)
app.post('/api/v1/payments/create-order', paymentLimiter, paymentController.createPaymentOrder);
app.post('/api/v1/payments/verify', paymentLimiter, paymentController.verifyPayment);
app.post('/api/v1/payments/retry', paymentLimiter, paymentController.retryPayment);
app.post('/api/v1/webhooks/razorpay', express.raw({ type: 'application/json' }), paymentController.handleWebhook);

// Protected Admin APIs (Enforces requireAuth + requireAdmin)
const adminGuard = [requireAuth as any, requireAdmin as any];

// Admin Media Upload & Management (Cloudinary Integration)
app.post('/api/v1/admin/media/upload', adminGuard, upload.single('file'), mediaController.uploadMedia as any);
app.get('/api/v1/admin/media', adminGuard, mediaController.getMediaList as any);
app.get('/api/v1/admin/media/:id', adminGuard, mediaController.getMediaById as any);
app.delete('/api/v1/admin/media/:id', adminGuard, mediaController.deleteMedia as any);

// Dashboard Analytics
app.get('/api/v1/admin/dashboard', adminGuard, adminController.getDashboardStats as any);

// Admin Product Management
app.get('/api/v1/admin/products', adminGuard, adminController.getAdminProducts as any);
app.get('/api/v1/admin/products/:id', adminGuard, adminController.getAdminProductById as any);
app.post('/api/v1/admin/products', adminGuard, adminController.createProduct as any);
app.put('/api/v1/admin/products/:id', adminGuard, adminController.updateProduct as any);
app.patch('/api/v1/admin/products/:id/status', adminGuard, adminController.toggleProductStatus as any);
app.post('/api/v1/admin/products/:id/duplicate', adminGuard, adminController.duplicateProduct as any);
app.delete('/api/v1/admin/products/:id', adminGuard, adminController.deleteProduct as any);

// Category Management
app.get('/api/v1/admin/categories', adminGuard, adminController.getCategories as any);
app.post('/api/v1/admin/categories', adminGuard, adminController.createCategory as any);
app.put('/api/v1/admin/categories/:id', adminGuard, adminController.updateCategory as any);
app.delete('/api/v1/admin/categories/:id', adminGuard, adminController.deleteCategory as any);

// Collection Management
app.get('/api/v1/admin/collections', adminGuard, adminController.getCollections as any);
app.post('/api/v1/admin/collections', adminGuard, adminController.createCollection as any);
app.put('/api/v1/admin/collections/:id', adminGuard, adminController.updateCollection as any);
app.delete('/api/v1/admin/collections/:id', adminGuard, adminController.deleteCollection as any);

// Inventory Control
app.get('/api/v1/admin/inventory', adminGuard, adminController.getInventory as any);
app.patch('/api/v1/admin/inventory/:productId', adminGuard, adminController.updateInventory as any);

// Admin Order Management
app.get('/api/v1/admin/orders', adminGuard, adminOrderController.getOrders as any);
app.get('/api/v1/admin/orders/export', adminGuard, adminOrderController.exportOrdersCsv as any);
app.get('/api/v1/admin/orders/:id', adminGuard, adminOrderController.getOrderById as any);
app.patch('/api/v1/admin/orders/:id/status', adminGuard, adminOrderController.updateOrderStatus as any);
app.post('/api/v1/admin/orders/:id/notes', adminGuard, adminOrderController.addOrderNote as any);
app.post('/api/v1/admin/orders/:id/refund', adminGuard, paymentController.refundOrder as any);
app.post('/api/v1/admin/orders/:id/cancel', adminGuard, adminOrderController.cancelOrder as any);

// Admin Customer Management
app.get('/api/v1/admin/customers', adminGuard, adminCustomerController.getCustomers as any);
app.get('/api/v1/admin/customers/:id', adminGuard, adminCustomerController.getCustomerById as any);
app.patch('/api/v1/admin/customers/:id/status', adminGuard, adminCustomerController.toggleCustomerSuspension as any);
app.get('/api/v1/admin/customers/:id/orders', adminGuard, adminCustomerController.getCustomerOrders as any);
app.get('/api/v1/admin/customers/:id/addresses', adminGuard, adminCustomerController.getCustomerAddresses as any);

// Admin Coupon Management
app.get('/api/v1/admin/coupons', adminGuard, couponController.getCoupons as any);
app.post('/api/v1/admin/coupons', adminGuard, couponController.createCoupon as any);
app.get('/api/v1/admin/coupons/:id', adminGuard, couponController.getCouponById as any);
app.put('/api/v1/admin/coupons/:id', adminGuard, couponController.updateCoupon as any);
app.delete('/api/v1/admin/coupons/:id', adminGuard, couponController.deactivateCoupon as any);

// Admin Review Moderation
app.get('/api/v1/admin/reviews', adminGuard, reviewController.getAdminReviews as any);
app.patch('/api/v1/admin/reviews/:id/status', adminGuard, reviewController.moderateReview as any);
app.delete('/api/v1/admin/reviews/:id', adminGuard, reviewController.deleteReview as any);

// Admin Content Management (CMS)
app.get('/api/v1/admin/content', adminGuard, contentController.getAllBlocks as any);
app.get('/api/v1/admin/content/:key', adminGuard, contentController.getBlockByKey as any);
app.post('/api/v1/admin/content', adminGuard, contentController.upsertBlock as any);
app.delete('/api/v1/admin/content/:key', adminGuard, contentController.deleteBlock as any);

// Global Error Handler
app.use(errorHandler);

export default app;
