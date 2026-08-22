import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';

export interface CreateOrderInput {
  userId?: string;
  guestEmail?: string;
  contactInformation: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    name: string;
    phone: string;
    street: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  deliveryMethod: {
    id: string;
    name: string;
    estimatedDays: string;
    price: number;
  };
  paymentMethod: 'Razorpay' | 'Stripe' | 'Cash on Delivery';
  items: {
    productId: string;
    quantity: number;
    selectedSize?: string;
  }[];
  couponCode?: string;
}

export const orderBackendService = {
  async createOrder(input: CreateOrderInput) {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const orderNumber = `AUR-${dateStr}-${randomSuffix}`;

    // Execute within Prisma DB Transaction
    return await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      const orderItemsData = [];

      for (const itemInput of input.items) {
        const product = await tx.product.findUnique({
          where: { id: itemInput.productId },
          include: { images: true },
        });

        if (!product || !product.isPublished) {
          throw new AppError(`Product with ID ${itemInput.productId} is no longer available.`, 400);
        }

        if (product.stock < itemInput.quantity) {
          throw new AppError(`Insufficient stock for "${product.name}". Requested: ${itemInput.quantity}, Available: ${product.stock}`, 400);
        }

        // Authoritative server-side calculations
        const unitPrice = product.price;
        const totalPrice = unitPrice * itemInput.quantity;
        subtotal += totalPrice;

        // Reduce Inventory Stock
        await tx.product.update({
          where: { id: product.id },
          data: { stock: product.stock - itemInput.quantity },
        });

        orderItemsData.push({
          productId: product.id,
          productName: product.name,
          productImage: product.images[0]?.url || '',
          sku: product.sku,
          quantity: itemInput.quantity,
          unitPrice,
          totalPrice,
          variantSnapshot: itemInput.selectedSize ? { size: itemInput.selectedSize } : undefined,
        });
      }

      // Authoritative coupon discount validation
      let discount = 0;
      if (input.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: input.couponCode, isActive: true },
        });

        if (coupon) {
          if (!coupon.minimumOrderValue || subtotal >= coupon.minimumOrderValue) {
            if (coupon.discountType === 'PERCENTAGE') {
              const calc = (subtotal * coupon.discountValue) / 100;
              discount = coupon.maximumDiscount ? Math.min(calc, coupon.maximumDiscount) : calc;
            } else {
              discount = Math.min(coupon.discountValue, subtotal);
            }

            await tx.coupon.update({
              where: { id: coupon.id },
              data: { usedCount: coupon.usedCount + 1 },
            });
          }
        }
      }

      // Authoritative shipping and tax calculations
      const shippingFee = input.deliveryMethod.price;
      const codFee = input.paymentMethod === 'Cash on Delivery' ? 5 : 0;
      const taxableSubtotal = Math.max(0, subtotal - discount);
      const tax = Math.round(taxableSubtotal * 0.05 * 100) / 100;
      const total = Math.max(0, taxableSubtotal + shippingFee + codFee + tax);

      // Create Order in DB
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: input.userId || null,
          guestEmail: input.userId ? null : input.contactInformation.email,
          firstName: input.contactInformation.firstName,
          lastName: input.contactInformation.lastName,
          phone: input.contactInformation.phone,
          shippingAddressSnapshot: input.shippingAddress,
          deliveryMethod: input.deliveryMethod,
          paymentMethod: input.paymentMethod,
          paymentStatus: 'PAID',
          orderStatus: 'Confirmed',
          subtotal,
          discount,
          shipping: shippingFee + codFee,
          tax,
          total,
          couponCode: input.couponCode || null,
          trackingNumber: `TRK-${orderNumber.replace(/[^0-9]/g, '')}`,
          items: {
            create: orderItemsData,
          },
          payments: {
            create: [
              {
                provider: input.paymentMethod === 'Razorpay' ? 'Razorpay' : input.paymentMethod === 'Stripe' ? 'Stripe' : 'COD',
                providerPaymentId: `tx-${Date.now()}`,
                amount: total,
                currency: 'USD',
                status: 'PAID',
              },
            ],
          },
        },
        include: {
          items: true,
        },
      });

      return createdOrder;
    });
  },

  async getOrders(userId?: string) {
    const where = userId ? { userId } : {};
    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });

    return orders.map((o) => ({
      ...o,
      customerName: `${o.firstName} ${o.lastName}`,
      customerEmail: o.guestEmail || '',
      customerPhone: o.phone,
      contactInformation: {
        firstName: o.firstName,
        lastName: o.lastName,
        email: o.guestEmail || '',
        phone: o.phone,
      },
      shippingAddress: o.shippingAddressSnapshot as any,
      deliveryMethod: o.deliveryMethod as any,
      shippingFee: o.shipping,
      createdAt: o.createdAt.toISOString().slice(0, 10),
    }));
  },

  async getOrder(orderNumberOrId: string) {
    const order = await prisma.order.findFirst({
      where: {
        OR: [{ orderNumber: orderNumberOrId }, { id: orderNumberOrId }],
      },
      include: { items: true },
    });

    if (!order) return null;

    return {
      ...order,
      customerName: `${order.firstName} ${order.lastName}`,
      customerEmail: order.guestEmail || '',
      customerPhone: order.phone,
      contactInformation: {
        firstName: order.firstName,
        lastName: order.lastName,
        email: order.guestEmail || '',
        phone: order.phone,
      },
      shippingAddress: order.shippingAddressSnapshot as any,
      deliveryMethod: order.deliveryMethod as any,
      shippingFee: order.shipping,
      createdAt: order.createdAt.toISOString().slice(0, 10),
    };
  },
};
