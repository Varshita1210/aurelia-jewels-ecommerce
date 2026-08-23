import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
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

import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { ForgotPasswordPage } from '../pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '../pages/auth/ResetPasswordPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { UnauthorizedPage } from '../pages/UnauthorizedPage';

// Lazy Loaded Heavy Routes (Code Splitting)
const CheckoutPage = lazy(() => import('../pages/checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage })));
const OrderConfirmationPage = lazy(() => import('../pages/checkout/OrderConfirmationPage').then((m) => ({ default: m.OrderConfirmationPage })));

const AccountLayout = lazy(() => import('../pages/account/AccountLayout').then((m) => ({ default: m.AccountLayout })));
const AccountOverviewPage = lazy(() => import('../pages/account/AccountOverviewPage').then((m) => ({ default: m.AccountOverviewPage })));
const OrderHistoryPage = lazy(() => import('../pages/account/OrderHistoryPage').then((m) => ({ default: m.OrderHistoryPage })));
const OrderDetailPage = lazy(() => import('../pages/account/OrderDetailPage').then((m) => ({ default: m.OrderDetailPage })));
const AccountWishlistPage = lazy(() => import('../pages/account/AccountWishlistPage').then((m) => ({ default: m.AccountWishlistPage })));
const AddressesPage = lazy(() => import('../pages/account/AddressesPage').then((m) => ({ default: m.AddressesPage })));
const AccountSettingsPage = lazy(() => import('../pages/account/AccountSettingsPage').then((m) => ({ default: m.AccountSettingsPage })));

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));
const AdminProductsPage = lazy(() => import('../pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage })));
const ProductFormPage = lazy(() => import('../pages/admin/ProductFormPage').then((m) => ({ default: m.ProductFormPage })));
const AdminCategoriesPage = lazy(() => import('../pages/admin/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })));
const AdminCollectionsPage = lazy(() => import('../pages/admin/AdminCollectionsPage').then((m) => ({ default: m.AdminCollectionsPage })));
const AdminInventoryPage = lazy(() => import('../pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage })));
const AdminOrdersPage = lazy(() => import('../pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage })));
const AdminOrderDetailPage = lazy(() => import('../pages/admin/AdminOrderDetailPage').then((m) => ({ default: m.AdminOrderDetailPage })));
const AdminCustomersPage = lazy(() => import('../pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage })));
const AdminCustomerDetailPage = lazy(() => import('../pages/admin/AdminCustomerDetailPage').then((m) => ({ default: m.AdminCustomerDetailPage })));
const AdminCouponsPage = lazy(() => import('../pages/admin/AdminCouponsPage').then((m) => ({ default: m.AdminCouponsPage })));
const CouponFormPage = lazy(() => import('../pages/admin/CouponFormPage').then((m) => ({ default: m.CouponFormPage })));
const AdminReviewsPage = lazy(() => import('../pages/admin/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })));
const AdminContentDashboardPage = lazy(() => import('../pages/admin/AdminContentDashboardPage').then((m) => ({ default: m.AdminContentDashboardPage })));
const AdminHeroContentPage = lazy(() => import('../pages/admin/AdminHeroContentPage').then((m) => ({ default: m.AdminHeroContentPage })));
const AdminAnnouncementContentPage = lazy(() => import('../pages/admin/AdminAnnouncementContentPage').then((m) => ({ default: m.AdminAnnouncementContentPage })));
const AdminBannersContentPage = lazy(() => import('../pages/admin/AdminBannersContentPage').then((m) => ({ default: m.AdminBannersContentPage })));
const AdminAboutFooterContentPage = lazy(() => import('../pages/admin/AdminAboutFooterContentPage').then((m) => ({ default: m.AdminAboutFooterContentPage })));
const AdminFeaturedCollectionsContentPage = lazy(() => import('../pages/admin/AdminFeaturedCollectionsContentPage').then((m) => ({ default: m.AdminFeaturedCollectionsContentPage })));
const AdminMediaLibraryPage = lazy(() => import('../pages/admin/AdminMediaLibraryPage').then((m) => ({ default: m.AdminMediaLibraryPage })));

const LoadingFallback: React.FC = () => (
  <div className="min-h-[50vh] flex flex-col items-center justify-center p-12 text-stone-500 font-serif space-y-3">
    <div className="w-8 h-8 border-2 border-champagne-500 border-t-transparent rounded-full animate-spin" />
    <span className="text-xs uppercase tracking-widest text-charcoal-700">Loading Aurelia...</span>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<LoadingFallback />}>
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

        {/* 3. Protected Admin Portal Routes */}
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
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:id/edit" element={<ProductFormPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="collections" element={<AdminCollectionsPage />} />
          <Route path="inventory" element={<AdminInventoryPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route path="orders/:id" element={<AdminOrderDetailPage />} />
          <Route path="customers" element={<AdminCustomersPage />} />
          <Route path="customers/:id" element={<AdminCustomerDetailPage />} />
          <Route path="coupons" element={<AdminCouponsPage />} />
          <Route path="coupons/new" element={<CouponFormPage />} />
          <Route path="coupons/:id/edit" element={<CouponFormPage />} />
          <Route path="reviews" element={<AdminReviewsPage />} />
          <Route path="content" element={<AdminContentDashboardPage />} />
          <Route path="content/hero" element={<AdminHeroContentPage />} />
          <Route path="content/announcement" element={<AdminAnnouncementContentPage />} />
          <Route path="content/banners" element={<AdminBannersContentPage />} />
          <Route path="content/about-footer" element={<AdminAboutFooterContentPage />} />
          <Route path="content/featured-collections" element={<AdminFeaturedCollectionsContentPage />} />
          <Route path="media" element={<AdminMediaLibraryPage />} />
          <Route path="settings" element={<AdminDashboardPage />} />
        </Route>

        {/* 404 Fallback */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
};
