import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { StorefrontLayout } from '../layouts/StorefrontLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminGuard } from '../components/auth/AdminGuard';

import { HomePage } from '../pages/HomePage';
import { ShopPage } from '../pages/ShopPage';
import { SearchPage } from '../pages/SearchPage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CollectionsPage } from '../pages/CollectionsPage';
import { AboutPage } from '../pages/AboutPage';
import { WishlistPage } from '../pages/WishlistPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutLayout } from '../layouts/CheckoutLayout';
import { CheckoutPage } from '../pages/checkout/CheckoutPage';
import { OrderConfirmationPage } from '../pages/checkout/OrderConfirmationPage';

import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';

import { AccountLayout } from '../pages/account/AccountLayout';
import { AccountOverviewPage } from '../pages/account/AccountOverviewPage';
import { OrderHistoryPage } from '../pages/account/OrderHistoryPage';
import { OrderDetailPage } from '../pages/account/OrderDetailPage';
import { AccountWishlistPage } from '../pages/account/AccountWishlistPage';
import { AddressesPage } from '../pages/account/AddressesPage';
import { AccountSettingsPage } from '../pages/account/AccountSettingsPage';

import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminProductsPage } from '../pages/admin/AdminProductsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* 1. Dedicated Checkout Routes */}
      <Route path="/checkout" element={<CheckoutLayout />}>
        <Route index element={<CheckoutPage />} />
      </Route>

      {/* 2. Public Storefront Routes */}
      <Route path="/" element={<StorefrontLayout />}>
        <Route index element={<HomePage />} />
        <Route path="shop" element={<ShopPage />} />
        <Route path="shop/:categorySlug" element={<ShopPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="product/:id" element={<ProductDetailPage />} />
        <Route path="collections" element={<CollectionsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />

        {/* Public Auth Pages */}
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="forgot-password" element={<ForgotPasswordPage />} />
        <Route path="reset-password" element={<ResetPasswordPage />} />
        <Route path="unauthorized" element={<UnauthorizedPage />} />

        {/* Protected Customer Account Portal */}
        <Route
          path="account"
          element={
            <ProtectedRoute>
              <AccountLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AccountOverviewPage />} />
          <Route path="orders" element={<OrderHistoryPage />} />
          <Route path="orders/:id" element={<OrderDetailPage />} />
          <Route path="wishlist" element={<AccountWishlistPage />} />
          <Route path="addresses" element={<AddressesPage />} />
          <Route path="settings" element={<AccountSettingsPage />} />
        </Route>
      </Route>

      {/* 2. Protected Admin Portal Routes */}
      <Route
        path="/admin"
        element={
          <AdminGuard>
            <AdminLayout />
          </AdminGuard>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="products" element={<AdminProductsPage />} />
        <Route path="categories" element={<AdminProductsPage />} />
        <Route path="collections" element={<AdminProductsPage />} />
        <Route path="inventory" element={<AdminProductsPage />} />
        <Route path="orders" element={<AdminDashboardPage />} />
        <Route path="customers" element={<AdminDashboardPage />} />
        <Route path="coupons" element={<AdminProductsPage />} />
        <Route path="reviews" element={<AdminDashboardPage />} />
      </Route>

      {/* 404 Fallback */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
