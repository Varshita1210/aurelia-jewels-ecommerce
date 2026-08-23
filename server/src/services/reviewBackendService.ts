import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { auditLogService } from './auditLogService.js';

export const reviewBackendService = {
  /**
   * Submit review by authenticated customer
   * Performs server-side verified purchase check against completed user orders.
   * Default status is PENDING (requires admin moderation before public display).
   */
  async submitReview(userId: string, data: { productId: string; rating: number; title: string; comment: string }) {
    const product = await prisma.product.findUnique({ where: { id: data.productId } });
    if (!product) throw new AppError('Product not found', 404);

    if (data.rating < 1 || data.rating > 5) {
      throw new AppError('Rating must be an integer between 1 and 5 stars.', 400);
    }

    if (!data.title || !data.title.trim()) {
      throw new AppError('Review title is required.', 400);
    }

    if (!data.comment || !data.comment.trim()) {
      throw new AppError('Review comment is required.', 400);
    }

    // Check for existing review by same user on same product
    const existing = await prisma.review.findFirst({
      where: { userId, productId: data.productId },
    });
    if (existing) {
      throw new AppError('You have already submitted a review for this product.', 400);
    }

    // Server-side Verified Purchase Validation
    const userOrder = await prisma.order.findFirst({
      where: {
        userId,
        orderStatus: { in: ['Confirmed', 'Processing', 'Shipped', 'Delivered'] },
        items: { some: { productId: data.productId } },
      },
    });

    const isVerifiedPurchase = Boolean(userOrder);

    const review = await prisma.review.create({
      data: {
        userId,
        productId: data.productId,
        orderId: userOrder?.id || null,
        rating: Math.round(data.rating),
        title: data.title.trim(),
        comment: data.comment.trim(),
        isVerifiedPurchase,
        status: 'PENDING',
      },
    });

    return {
      review,
      message: 'Thank you! Your review has been submitted and is currently pending moderation by store management.',
    };
  },

  /**
   * Admin Review Moderation List
   */
  async getAdminReviews(params?: { search?: string; status?: string; page?: number; limit?: number }) {
    const where: any = {};
    if (params?.status && params.status !== 'all') {
      where.status = params.status;
    }

    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { comment: { contains: q, mode: 'insensitive' } },
        { product: { name: { contains: q, mode: 'insensitive' } } },
        { user: { firstName: { contains: q, mode: 'insensitive' } } },
        { user: { lastName: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const page = params?.page || 1;
    const limit = params?.limit || 15;

    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          product: { select: { id: true, name: true, slug: true, images: { take: 1 } } },
          user: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return {
      reviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Admin Moderate Review (Approve / Reject)
   */
  async moderateReview(id: string, newStatus: 'APPROVED' | 'REJECTED', adminUser: { id: string }) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new AppError('Review not found', 404);

    const updated = await prisma.review.update({
      where: { id },
      data: { status: newStatus },
    });

    // Recalculate Product average rating & review count if status changed to/from APPROVED
    await this.recalculateProductRating(review.productId);

    await auditLogService.log({
      adminId: adminUser.id,
      action: `REVIEW_${newStatus}`,
      entityType: 'Review',
      entityId: id,
    });

    return updated;
  },

  /**
   * Admin Delete Review
   */
  async deleteReview(id: string, adminUser: { id: string }) {
    const review = await prisma.review.findUnique({ where: { id } });
    if (!review) throw new AppError('Review not found', 404);

    const productId = review.productId;
    await prisma.review.delete({ where: { id } });

    await this.recalculateProductRating(productId);

    await auditLogService.log({
      adminId: adminUser.id,
      action: 'REVIEW_DELETED',
      entityType: 'Review',
      entityId: id,
    });

    return { success: true, message: 'Review deleted' };
  },

  /**
   * Recalculate average rating & review count for a product
   */
  async recalculateProductRating(productId: string) {
    const approvedReviews = await prisma.review.findMany({
      where: { productId, status: 'APPROVED' },
    });

    const count = approvedReviews.length;
    const avg = count > 0 ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / count : 5.0;

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(avg * 10) / 10,
        reviewCount: count,
      },
    });
  },

  /**
   * Fetch Approved Reviews for Public Storefront Product Detail Page
   * Returns rating breakdown and supports sorting & pagination.
   */
  async getPublicProductReviews(productId: string, params?: { page?: number; limit?: number; sort?: string; filterVerified?: boolean }) {
    const where: any = { productId, status: 'APPROVED' };
    if (params?.filterVerified) {
      where.isVerifiedPurchase = true;
    }

    let orderBy: any = { createdAt: 'desc' };
    if (params?.sort === 'highest') orderBy = { rating: 'desc' };
    else if (params?.sort === 'lowest') orderBy = { rating: 'asc' };

    const page = params?.page || 1;
    const limit = params?.limit || 10;

    // Fetch approved reviews, total count, and all ratings for breakdown
    const [reviews, total, allApproved] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { firstName: true, lastName: true, avatar: true } },
        },
      }),
      prisma.review.count({ where }),
      prisma.review.findMany({
        where: { productId, status: 'APPROVED' },
        select: { rating: true },
      }),
    ]);

    const breakdown = {
      5: allApproved.filter((r) => r.rating === 5).length,
      4: allApproved.filter((r) => r.rating === 4).length,
      3: allApproved.filter((r) => r.rating === 3).length,
      2: allApproved.filter((r) => r.rating === 2).length,
      1: allApproved.filter((r) => r.rating === 1).length,
    };

    const avgRating = allApproved.length > 0
      ? Math.round((allApproved.reduce((sum, r) => sum + r.rating, 0) / allApproved.length) * 10) / 10
      : 5.0;

    const formattedReviews = reviews.map((r) => ({
      id: r.id,
      customerName: `${r.user.firstName} ${r.user.lastName.charAt(0)}.`,
      customerAvatar: r.user.avatar,
      rating: r.rating,
      title: r.title,
      comment: r.comment,
      isVerifiedPurchase: r.isVerifiedPurchase,
      createdAt: r.createdAt,
    }));

    return {
      reviews: formattedReviews,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      averageRating: avgRating,
      reviewCount: allApproved.length,
      breakdown,
    };
  },
};
