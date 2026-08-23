export type UserRole = 'CUSTOMER' | 'ADMIN';

export interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  createdAt: string;
  addresses?: Address[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isPublished: boolean;
  productCount?: number;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  bannerImage?: string;
  isPublished: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  isPrimary?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  shortDescription?: string;
  price: number;
  compareAtPrice?: number;
  discountPercentage?: number;
  sku: string;
  stock: number;
  reservedStock?: number;
  categoryId: string;
  categorySlug?: string;
  categoryName: string;
  collectionId?: string;
  collectionSlug?: string;
  collectionName?: string;
  material: string; // e.g. '18K Yellow Gold', '925 Sterling Silver', 'Rose Gold', 'Platinum'
  weight?: string;
  dimensions?: string;
  sizes?: string[];
  colors?: string[];
  variants?: any[];
  images: ProductImage[];
  tags: string[];
  isNew?: boolean;
  isFeatured: boolean;
  isBestseller: boolean;
  isPublished: boolean;
  rating: number;
  reviewCount: number;
  createdAt: string;
}

export interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface WishlistItem {
  id: string;
  product: Product;
  addedAt: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Processing' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Returned';
export type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Refunded';
export type PaymentMethod = 'Razorpay' | 'Stripe' | 'Cash on Delivery';

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  sku?: string;
  price: number;
  unitPrice: number;
  totalPrice: number;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface DeliveryMethodOption {
  id: 'standard' | 'express';
  name: string;
  estimatedDays: string;
  price: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  guestCustomer?: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  contactInformation: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  couponCode?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  deliveryMethod: DeliveryMethodOption;
  shippingAddress: Address;
  trackingNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  productId: string;
  productName?: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  comment: string;
  isApproved: boolean;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'PERCENTAGE' | 'FIXED';
  value: number;
  minOrderValue?: number;
  maxDiscount?: number;
  expiryDate: string;
  usageLimit?: number;
  usageCount: number;
  isActive: boolean;
}

export interface ProductFilterState {
  category: string;
  collection: string;
  priceRange: [number, number];
  material: string;
  availability: 'all' | 'inStock' | 'lowStock' | 'outOfStock';
  inStockOnly?: boolean;
  sortBy: 'featured' | 'newest' | 'price-low' | 'price-high' | 'bestselling' | 'rating';
  searchQuery: string;
}
