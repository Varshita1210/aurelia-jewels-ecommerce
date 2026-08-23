import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { auditLogService } from './auditLogService.js';

export const couponBackendService = {
  /**
   * Get all coupons for Admin view
   */
  async getCoupons(params?: { search?: string; status?: 'all' | 'active' | 'inactive' }) {
    const where: any = {};
    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { code: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (params?.status === 'active') where.isActive = true;
    else if (params?.status === 'inactive') where.isActive = false;

    const coupons = await prisma.coupon.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { usages: true } },
      },
    });

    return coupons.map((c) => ({
      id: c.id,
      code: c.code,
      description: c.description,
      discountType: c.discountType,
      discountValue: c.discountValue,
      minimumOrderValue: c.minimumOrderValue,
      maximumDiscount: c.maximumDiscount,
      usageLimit: c.usageLimit,
      perCustomerLimit: c.perCustomerLimit,
      usedCount: c.usedCount,
      applicableCategoryIds: c.applicableCategoryIds,
      applicableCollectionIds: c.applicableCollectionIds,
      applicableProductIds: c.applicableProductIds,
      startsAt: c.startsAt,
      expiresAt: c.expiresAt,
      isActive: c.isActive,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    }));
  },

  /**
   * Get single coupon
   */
  async getCouponById(id: string) {
    const coupon = await prisma.coupon.findUnique({
      where: { id },
      include: { usages: { include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } } } },
    });
    if (!coupon) throw new AppError('Coupon not found', 404);
    return coupon;
  },

  /**
   * Create new coupon
   */
  async createCoupon(data: any, adminUser?: { id: string }) {
    const cleanCode = data.code.toUpperCase().trim();

    const existing = await prisma.coupon.findUnique({ where: { code: cleanCode } });
    if (existing) {
      throw new AppError(`Coupon code "${cleanCode}" already exists.`, 400);
    }

    const coupon = await prisma.coupon.create({
      data: {
        code: cleanCode,
        description: data.description || null,
        discountType: data.discountType || 'PERCENTAGE',
        discountValue: Number(data.discountValue),
        minimumOrderValue: data.minimumOrderValue ? Number(data.minimumOrderValue) : null,
        maximumDiscount: data.maximumDiscount ? Number(data.maximumDiscount) : null,
        usageLimit: data.usageLimit ? Number(data.usageLimit) : null,
        perCustomerLimit: data.perCustomerLimit ? Number(data.perCustomerLimit) : null,
        applicableCategoryIds: data.applicableCategoryIds || [],
        applicableCollectionIds: data.applicableCollectionIds || [],
        applicableProductIds: data.applicableProductIds || [],
        startsAt: data.startsAt ? new Date(data.startsAt) : new Date(),
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
      },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'COUPON_CREATED',
        entityType: 'Coupon',
        entityId: coupon.id,
        metadata: { code: coupon.code, discountType: coupon.discountType, discountValue: coupon.discountValue },
      });
    }

    return coupon;
  },

  /**
   * Update existing coupon
   */
  async updateCoupon(id: string, data: any, adminUser?: { id: string }) {
    const coupon = await prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new AppError('Coupon not found', 404);

    if (data.code && data.code.toUpperCase().trim() !== coupon.code) {
      const existing = await prisma.coupon.findUnique({ where: { code: data.code.toUpperCase().trim() } });
      if (existing) throw new AppError(`Coupon code "${data.code}" already exists.`, 400);
    }

    const updated = await prisma.coupon.update({
      where: { id },
      data: {
        code: data.code ? data.code.toUpperCase().trim() : undefined,
        description: data.description !== undefined ? data.description : undefined,
        discountType: data.discountType || undefined,
        discountValue: data.discountValue !== undefined ? Number(data.discountValue) : undefined,
        minimumOrderValue: data.minimumOrderValue !== undefined ? (data.minimumOrderValue ? Number(data.minimumOrderValue) : null) : undefined,
        maximumDiscount: data.maximumDiscount !== undefined ? (data.maximumDiscount ? Number(data.maximumDiscount) : null) : undefined,
        usageLimit: data.usageLimit !== undefined ? (data.usageLimit ? Number(data.usageLimit) : null) : undefined,
        perCustomerLimit: data.perCustomerLimit !== undefined ? (data.perCustomerLimit ? Number(data.perCustomerLimit) : null) : undefined,
        applicableCategoryIds: data.applicableCategoryIds !== undefined ? data.applicableCategoryIds : undefined,
        applicableCollectionIds: data.applicableCollectionIds !== undefined ? data.applicableCollectionIds : undefined,
        applicableProductIds: data.applicableProductIds !== undefined ? data.applicableProductIds : undefined,
        startsAt: data.startsAt ? new Date(data.startsAt) : undefined,
        expiresAt: data.expiresAt !== undefined ? (data.expiresAt ? new Date(data.expiresAt) : null) : undefined,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
      },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'COUPON_UPDATED',
        entityType: 'Coupon',
        entityId: id,
        metadata: { code: updated.code },
      });
    }

    return updated;
  },

  /**
   * Deactivate / Archive coupon safely without deleting usage history
   */
  async deactivateCoupon(id: string, adminUser?: { id: string }) {
    const coupon = await prisma.coupon.findUnique({ where: { id } });
    if (!coupon) throw new AppError('Coupon not found', 404);

    const updated = await prisma.coupon.update({
      where: { id },
      data: { isActive: false },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'COUPON_DEACTIVATED',
        entityType: 'Coupon',
        entityId: id,
      });
    }

    return updated;
  },

  /**
   * Centralized Coupon Validation Engine
   * Validates coupon rules, date limits, usage counts, minimum order requirements, item restrictions,
   * and calculates authoritative discount amount with maximum discount caps!
   */
  async validateCoupon(params: {
    code: string;
    subtotal: number;
    userId?: string;
    items?: Array<{ productId: string; categoryId?: string; collectionId?: string; unitPrice: number; quantity: number }>;
  }) {
    const cleanCode = params.code.toUpperCase().trim();
    const coupon = await prisma.coupon.findUnique({ where: { code: cleanCode } });

    if (!coupon) {
      throw new AppError('Invalid promo code. Coupon does not exist.', 404);
    }

    if (!coupon.isActive) {
      throw new AppError('This coupon is currently inactive.', 400);
    }

    const now = new Date();
    if (coupon.startsAt && now < coupon.startsAt) {
      throw new AppError(`This coupon will become valid on ${coupon.startsAt.toLocaleDateString()}.`, 400);
    }

    if (coupon.expiresAt && now > coupon.expiresAt) {
      throw new AppError('This coupon has expired.', 400);
    }

    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
      throw new AppError('This coupon has reached its maximum total usage limit.', 400);
    }

    // Per-customer usage check
    if (params.userId && coupon.perCustomerLimit !== null) {
      const userUsageCount = await prisma.couponUsage.count({
        where: { couponId: coupon.id, userId: params.userId },
      });
      if (userUsageCount >= coupon.perCustomerLimit) {
        throw new AppError(`You have already used this coupon the maximum allowed times (${coupon.perCustomerLimit}).`, 400);
      }
    }

    if (coupon.minimumOrderValue !== null && params.subtotal < coupon.minimumOrderValue) {
      throw new AppError(`Minimum order value of ₹${coupon.minimumOrderValue.toLocaleString()} required for this coupon.`, 400);
    }

    // Check product/category/collection restrictions if defined
    let eligibleSubtotal = params.subtotal;
    if (params.items && params.items.length > 0) {
      const hasRestrictions =
        (coupon.applicableCategoryIds && coupon.applicableCategoryIds.length > 0) ||
        (coupon.applicableCollectionIds && coupon.applicableCollectionIds.length > 0) ||
        (coupon.applicableProductIds && coupon.applicableProductIds.length > 0);

      if (hasRestrictions) {
        const eligibleItems = params.items.filter((item) => {
          if (coupon.applicableProductIds.length > 0 && coupon.applicableProductIds.includes(item.productId)) return true;
          if (coupon.applicableCategoryIds.length > 0 && item.categoryId && coupon.applicableCategoryIds.includes(item.categoryId)) return true;
          if (coupon.applicableCollectionIds.length > 0 && item.collectionId && coupon.applicableCollectionIds.includes(item.collectionId)) return true;
          return false;
        });

        if (eligibleItems.length === 0) {
          throw new AppError('This coupon is not applicable to any items in your cart.', 400);
        }

        eligibleSubtotal = eligibleItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      discountAmount = (eligibleSubtotal * coupon.discountValue) / 100;
      if (coupon.maximumDiscount !== null && discountAmount > coupon.maximumDiscount) {
        discountAmount = coupon.maximumDiscount;
      }
    } else {
      // FIXED
      discountAmount = Math.min(coupon.discountValue, eligibleSubtotal);
    }

    discountAmount = Math.round(discountAmount * 100) / 100;

    return {
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maximumDiscount: coupon.maximumDiscount,
      calculatedDiscount: discountAmount,
      finalTotal: Math.max(0, params.subtotal - discountAmount),
    };
  },

  /**
   * Record coupon usage inside order creation transaction
   */
  async recordCouponUsage(couponCode: string, userId: string, orderId: string, tx?: any) {
    const db = tx || prisma;
    const cleanCode = couponCode.toUpperCase().trim();
    const coupon = await db.coupon.findUnique({ where: { code: cleanCode } });

    if (!coupon) return null;

    // Increment count & create usage
    await db.coupon.update({
      where: { id: coupon.id },
      data: { usedCount: coupon.usedCount + 1 },
    });

    return db.couponUsage.create({
      data: {
        couponId: coupon.id,
        userId,
        orderId,
      },
    });
  },
};
