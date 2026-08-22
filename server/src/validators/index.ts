import { z } from 'zod';

export const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const createAddressSchema = z.object({
  fullName: z.string().min(1, 'Full name is required'),
  phone: z.string().min(1, 'Phone number is required'),
  addressLine1: z.string().min(1, 'Street address is required'),
  addressLine2: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  postalCode: z.string().min(1, 'Postal code is required'),
  country: z.string().default('United States'),
  isDefault: z.boolean().optional(),
});

export const createOrderSchema = z.object({
  contactInformation: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(1),
  }),
  shippingAddress: z.object({
    name: z.string(),
    phone: z.string(),
    street: z.string(),
    city: z.string(),
    state: z.string(),
    postalCode: z.string(),
    country: z.string(),
  }),
  deliveryMethod: z.object({
    id: z.string(),
    name: z.string(),
    estimatedDays: z.string(),
    price: z.number(),
  }),
  paymentMethod: z.enum(['Razorpay', 'Stripe', 'Cash on Delivery']),
  items: z.array(
    z.object({
      productId: z.string(),
      quantity: z.number().min(1),
      selectedSize: z.string().optional(),
    })
  ).min(1, 'Cart items required'),
  couponCode: z.string().optional(),
});
