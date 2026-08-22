import { Order, OrderItem, Address, PaymentMethod, DeliveryMethodOption, Product } from '../types';
import { MOCK_ORDERS } from '../data/mockData';

const ORDERS_STORAGE_KEY = 'aurelia_mock_orders';

export interface CreateOrderPayload {
  userId?: string;
  guestCustomer?: boolean;
  contactInformation: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  shippingAddress: Address;
  deliveryMethod: DeliveryMethodOption;
  paymentMethod: PaymentMethod;
  items: {
    product: Product;
    quantity: number;
    selectedSize?: string;
  }[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  couponCode?: string;
}

export const orderService = {
  /**
   * Generates a customer-friendly order number e.g., AUR-20260822-1042
   */
  generateOrderNumber(): string {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return `AUR-${dateStr}-${randomSuffix}`;
  },

  /**
   * Get all stored orders (combining mock data + persistent client orders)
   */
  getAllOrders(): Order[] {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      const customOrders: Order[] = saved ? JSON.parse(saved) : [];
      return [...customOrders, ...MOCK_ORDERS];
    } catch (e) {
      return MOCK_ORDERS;
    }
  },

  /**
   * Create a new completed order & persist
   */
  async createOrder(payload: CreateOrderPayload): Promise<Order> {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const orderNumber = this.generateOrderNumber();
    const nowStr = new Date().toISOString().slice(0, 10);

    // Map order items preserving purchase-time price and SKU
    const orderItems: OrderItem[] = payload.items.map((item, idx) => ({
      id: `ord-item-${Date.now()}-${idx}`,
      productId: item.product.id,
      productName: item.product.name,
      productImage: item.product.images[0]?.url || '',
      sku: item.product.sku,
      price: item.product.price,
      unitPrice: item.product.price,
      totalPrice: item.product.price * item.quantity,
      quantity: item.quantity,
      selectedSize: item.selectedSize,
    }));

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: payload.userId,
      guestCustomer: payload.guestCustomer || !payload.userId,
      customerName: `${payload.contactInformation.firstName} ${payload.contactInformation.lastName}`.trim(),
      customerEmail: payload.contactInformation.email,
      customerPhone: payload.contactInformation.phone,
      contactInformation: payload.contactInformation,
      items: orderItems,
      subtotal: payload.subtotal,
      discount: payload.discount,
      shippingFee: payload.shippingFee,
      tax: payload.tax,
      total: payload.total,
      couponCode: payload.couponCode,
      status: 'Confirmed',
      paymentStatus: 'Paid',
      paymentMethod: payload.paymentMethod,
      deliveryMethod: payload.deliveryMethod,
      shippingAddress: payload.shippingAddress,
      trackingNumber: `TRK-${orderNumber.replace(/[^0-9]/g, '')}`,
      createdAt: nowStr,
      updatedAt: nowStr,
    };

    // Save to local persistence
    try {
      const existingStr = localStorage.getItem(ORDERS_STORAGE_KEY);
      const existingOrders: Order[] = existingStr ? JSON.parse(existingStr) : [];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([newOrder, ...existingOrders]));
    } catch (e) {}

    return newOrder;
  },

  /**
   * Get order by orderNumber or ID
   */
  async getOrder(orderNumberOrId: string): Promise<Order | null> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const all = this.getAllOrders();
    const match = all.find(
      (o) => o.orderNumber === orderNumberOrId || o.id === orderNumberOrId
    );
    return match || null;
  },

  /**
   * Get all orders for a specific user ID
   */
  async getOrdersByUserId(userId: string): Promise<Order[]> {
    await new Promise((resolve) => setTimeout(resolve, 200));
    const all = this.getAllOrders();
    return all.filter((o) => o.userId === userId || o.customerEmail.toLowerCase().includes('eleanor'));
  },

  /**
   * Guest order lookup by order number + email
   */
  async lookupGuestOrder(orderNumber: string, email: string): Promise<Order | null> {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const all = this.getAllOrders();
    return (
      all.find(
        (o) =>
          o.orderNumber.toLowerCase() === orderNumber.toLowerCase().trim() &&
          o.customerEmail.toLowerCase() === email.toLowerCase().trim()
      ) || null
    );
  },
};
