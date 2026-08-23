import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { inventoryService } from './inventoryService.js';
import { auditLogService } from './auditLogService.js';

// Order status progression rules
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  Pending: ['Confirmed', 'Cancelled'],
  Confirmed: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered', 'Cancelled'],
  Delivered: [],
  Cancelled: [],
};

export const adminOrderService = {
  /**
   * Get Orders list with search, filters, pagination, and sorting
   */
  async getOrders(params: {
    search?: string;
    orderStatus?: string;
    paymentStatus?: string;
    deliveryMethod?: string;
    dateFilter?: 'today' | '7d' | '30d' | 'custom';
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
    sort?: string;
  }) {
    const where: any = {};

    // Search query
    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { guestEmail: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
        { user: { firstName: { contains: q, mode: 'insensitive' } } },
        { user: { lastName: { contains: q, mode: 'insensitive' } } },
      ];
    }

    // Status filters
    if (params.orderStatus && params.orderStatus !== 'all') {
      where.orderStatus = params.orderStatus;
    }

    if (params.paymentStatus && params.paymentStatus !== 'all') {
      where.paymentStatus = params.paymentStatus;
    }

    // Date range filter
    if (params.dateFilter || params.dateFrom || params.dateTo) {
      const now = new Date();
      let start: Date | undefined;
      let end: Date | undefined;

      if (params.dateFilter === 'today') {
        start = new Date(now.setHours(0, 0, 0, 0));
      } else if (params.dateFilter === '7d') {
        start = new Date(now.setDate(now.getDate() - 7));
      } else if (params.dateFilter === '30d') {
        start = new Date(now.setDate(now.getDate() - 30));
      } else if (params.dateFrom) {
        start = new Date(params.dateFrom);
      }

      if (params.dateTo) {
        end = new Date(params.dateTo);
        end.setHours(23, 59, 59, 999);
      }

      if (start || end) {
        where.createdAt = {};
        if (start) where.createdAt.gte = start;
        if (end) where.createdAt.lte = end;
      }
    }

    let orderBy: any = { createdAt: 'desc' };
    if (params.sort === 'date-asc') orderBy = { createdAt: 'asc' };
    else if (params.sort === 'total-high') orderBy = { total: 'desc' };
    else if (params.sort === 'total-low') orderBy = { total: 'asc' };

    const page = params.page || 1;
    const limit = params.limit || 15;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { id: true, firstName: true, lastName: true, email: true, phone: true } },
          items: { select: { id: true, productName: true, quantity: true, unitPrice: true } },
          payments: { take: 1, select: { provider: true, status: true } },
        },
      }),
      prisma.order.count({ where }),
    ]);

    const formatted = orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.user ? `${o.user.firstName} ${o.user.lastName}` : `${o.firstName} ${o.lastName}`,
      customerEmail: o.user?.email || o.guestEmail || '',
      customerPhone: o.phone,
      itemCount: o.items.reduce((sum, item) => sum + item.quantity, 0),
      total: o.total,
      paymentStatus: o.paymentStatus,
      paymentProvider: o.paymentMethod || o.payments[0]?.provider || 'COD',
      orderStatus: o.orderStatus,
      deliveryMethodName: (o.deliveryMethod as any)?.name || 'Standard Shipping',
      createdAt: o.createdAt,
      updatedAt: o.updatedAt,
      isGuest: !o.userId,
    }));

    return {
      orders: formatted,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Get single order details for admin viewer
   */
  async getOrderById(id: string) {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            avatar: true,
            isSuspended: true,
            createdAt: true,
          },
        },
        items: {
          include: {
            product: { select: { id: true, name: true, sku: true, images: { take: 1 } } },
          },
        },
        payments: true,
        statusHistory: { orderBy: { createdAt: 'desc' } },
        notes: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!order) return null;

    return {
      ...order,
      customer: order.user
        ? {
            id: order.user.id,
            name: `${order.user.firstName} ${order.user.lastName}`,
            email: order.user.email,
            phone: order.user.phone,
            avatar: order.user.avatar,
            isSuspended: order.user.isSuspended,
            joinedAt: order.user.createdAt,
            isRegistered: true,
          }
        : {
            name: `${order.firstName} ${order.lastName}`,
            email: order.guestEmail || '',
            phone: order.phone,
            isRegistered: false,
          },
    };
  },

  /**
   * Update Order Status with transition validation and history logging
   */
  async updateOrderStatus(id: string, newStatus: any, adminUser: { id: string; email: string }, note?: string) {
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) throw new AppError('Order not found', 404);

    const currentStatus = order.orderStatus;

    if (currentStatus === newStatus) {
      return order; // No change needed
    }

    // Validate status transition safety
    const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
    if (!allowed.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition from "${currentStatus}" to "${newStatus}". Allowed transitions: ${allowed.join(', ') || 'None (Terminal state)'}.`,
        400
      );
    }

    // If changing to Cancelled, trigger inventory restoration
    if (newStatus === 'Cancelled' && currentStatus !== 'Cancelled') {
      await inventoryService.restoreStockForOrder(id);
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Record Status History
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          previousStatus: currentStatus,
          newStatus: newStatus,
          changedBy: adminUser.email,
          note: note || `Status updated from ${currentStatus} to ${newStatus}`,
        },
      });

      return tx.order.update({
        where: { id },
        data: { orderStatus: newStatus },
      });
    });

    // Record Audit Log
    await auditLogService.log({
      adminId: adminUser.id,
      action: 'ORDER_STATUS_CHANGED',
      entityType: 'Order',
      entityId: id,
      metadata: { previousStatus: currentStatus, newStatus },
    });

    return updated;
  },

  /**
   * Add internal admin note
   */
  async addOrderNote(orderId: string, adminUser: { id: string; email: string }, noteText: string) {
    const order = await prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new AppError('Order not found', 404);

    if (!noteText.trim()) throw new AppError('Note text cannot be empty', 400);

    const note = await prisma.orderNote.create({
      data: {
        orderId,
        adminId: adminUser.id,
        adminName: adminUser.email,
        note: noteText.trim(),
      },
    });

    await auditLogService.log({
      adminId: adminUser.id,
      action: 'ORDER_NOTE_ADDED',
      entityType: 'Order',
      entityId: orderId,
    });

    return note;
  },

  /**
   * Refund order
   */
  async refundOrder(orderId: string, adminUser: { id: string; email: string }, reason?: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) throw new AppError('Order not found', 404);

    if (order.paymentStatus === 'REFUNDED') {
      throw new AppError('Order has already been refunded.', 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Update Payment records if any exist
      if (order.payments && order.payments.length > 0) {
        await tx.payment.updateMany({
          where: { orderId },
          data: { status: 'REFUNDED' },
        });
      }

      // Add note
      await tx.orderNote.create({
        data: {
          orderId,
          adminId: adminUser.id,
          adminName: adminUser.email,
          note: `Refund processed. Amount: $${order.total}. Reason: ${reason || 'Customer request'}`,
        },
      });

      return tx.order.update({
        where: { id: orderId },
        data: { paymentStatus: 'REFUNDED' },
      });
    });

    await auditLogService.log({
      adminId: adminUser.id,
      action: 'ORDER_REFUNDED',
      entityType: 'Order',
      entityId: orderId,
      metadata: { totalRefunded: order.total, reason },
    });

    return updated;
  },

  /**
   * Cancel order with stock restoration
   */
  async cancelOrder(orderId: string, adminUser: { id: string; email: string }, reason?: string) {
    return this.updateOrderStatus(orderId, 'Cancelled', adminUser, reason || 'Cancelled by store administrator');
  },

  /**
   * Export orders as CSV string
   */
  async exportOrdersCsv() {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { firstName: true, lastName: true, email: true } } },
    });

    const headers = ['Order Number', 'Customer Name', 'Customer Email', 'Date', 'Total', 'Payment Status', 'Order Status', 'Payment Method'];
    const rows = orders.map((o) => [
      o.orderNumber,
      o.user ? `${o.user.firstName} ${o.user.lastName}` : `${o.firstName} ${o.lastName}`,
      o.user?.email || o.guestEmail || '',
      o.createdAt.toISOString().split('T')[0],
      o.total.toFixed(2),
      o.paymentStatus,
      o.orderStatus,
      o.paymentMethod,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n');
    return csvContent;
  },
};
