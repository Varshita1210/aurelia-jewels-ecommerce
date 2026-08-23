import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { auditLogService } from './auditLogService.js';

export const adminCustomerService = {
  /**
   * Get Customer list with search, filters, and dynamic metrics
   */
  async getCustomers(params: {
    search?: string;
    status?: 'all' | 'active' | 'suspended';
    activity?: 'all' | 'hasOrders' | 'noOrders' | 'highValue';
    page?: number;
    limit?: number;
    sort?: string;
  }) {
    const where: any = { role: 'CUSTOMER' };

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { firstName: { contains: q, mode: 'insensitive' } },
        { lastName: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (params.status === 'active') where.isSuspended = false;
    else if (params.status === 'suspended') where.isSuspended = true;

    const page = params.page || 1;
    const limit = params.limit || 15;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          avatar: true,
          isSuspended: true,
          createdAt: true,
          orders: {
            select: {
              id: true,
              total: true,
              orderStatus: true,
              createdAt: true,
            },
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    const formatted = users.map((u) => {
      const validOrders = u.orders.filter((o) => o.orderStatus !== 'Cancelled');
      const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
      const orderCount = validOrders.length;
      const lastOrderDate = u.orders[0]?.createdAt || null;

      return {
        id: u.id,
        name: `${u.firstName} ${u.lastName}`,
        firstName: u.firstName,
        lastName: u.lastName,
        email: u.email,
        phone: u.phone,
        avatar: u.avatar,
        isSuspended: u.isSuspended,
        status: u.isSuspended ? 'SUSPENDED' : 'ACTIVE',
        joinedAt: u.createdAt,
        orderCount,
        totalSpent,
        lastOrderDate,
      };
    });

    // Client-side post filtering for activity filters if requested
    let filtered = formatted;
    if (params.activity === 'hasOrders') filtered = formatted.filter((c) => c.orderCount > 0);
    else if (params.activity === 'noOrders') filtered = formatted.filter((c) => c.orderCount === 0);
    else if (params.activity === 'highValue') filtered = formatted.filter((c) => c.totalSpent >= 1000);

    return {
      customers: filtered,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Get single customer detail view
   */
  async getCustomerById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        avatar: true,
        isSuspended: true,
        createdAt: true,
        addresses: true,
        orders: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            total: true,
            paymentStatus: true,
            orderStatus: true,
            createdAt: true,
          },
        },
      },
    });

    if (!user) return null;

    const validOrders = user.orders.filter((o) => o.orderStatus !== 'Cancelled');
    const totalSpent = validOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = validOrders.length;
    const averageOrderValue = orderCount > 0 ? totalSpent / orderCount : 0;
    const lastOrderDate = user.orders[0]?.createdAt || null;

    return {
      profile: {
        id: user.id,
        name: `${user.firstName} ${user.lastName}`,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isSuspended: user.isSuspended,
        status: user.isSuspended ? 'SUSPENDED' : 'ACTIVE',
        joinedAt: user.createdAt,
      },
      stats: {
        totalOrders: orderCount,
        totalSpent,
        averageOrderValue,
        lastOrderDate,
      },
      orders: user.orders,
      addresses: user.addresses,
    };
  },

  /**
   * Toggle Customer Account Suspension
   */
  async toggleCustomerSuspension(id: string, isSuspended: boolean, adminUser: { id: string; email: string }, reason?: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) throw new AppError('Customer not found', 404);

    if (user.role === 'ADMIN') {
      throw new AppError('Administrative accounts cannot be suspended.', 400);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isSuspended },
    });

    await auditLogService.log({
      adminId: adminUser.id,
      action: isSuspended ? 'CUSTOMER_SUSPENDED' : 'CUSTOMER_REACTIVATED',
      entityType: 'User',
      entityId: id,
      metadata: { reason: reason || 'Admin action' },
    });

    return {
      id: updated.id,
      name: `${updated.firstName} ${updated.lastName}`,
      email: updated.email,
      isSuspended: updated.isSuspended,
      status: updated.isSuspended ? 'SUSPENDED' : 'ACTIVE',
    };
  },
};
