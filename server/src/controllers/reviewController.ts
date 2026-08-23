import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { reviewBackendService } from '../services/reviewBackendService.js';

export const submitReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ success: false, message: 'You must be logged in to submit a review.' });
    }

    const { rating, title, comment } = req.body;
    const result = await reviewBackendService.submitReview(userId, {
      productId,
      rating: Number(rating),
      title,
      comment,
    });

    res.status(201).json({
      success: true,
      message: result.message,
      data: result.review,
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminReviews = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, status, page, limit } = req.query;
    const result = await reviewBackendService.getAdminReviews({
      search: search as string,
      status: status as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 15,
    });

    res.json({
      success: true,
      data: result.reviews,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const moderateReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'APPROVED' | 'REJECTED'
    if (!status || !['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status. Must be APPROVED or REJECTED.' });
    }

    const adminUser = req.user || { id: 'admin' };
    const updated = await reviewBackendService.moderateReview(id, status as any, adminUser);

    res.json({
      success: true,
      message: `Review ${status.toLowerCase()} successfully`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const adminUser = req.user || { id: 'admin' };
    const result = await reviewBackendService.deleteReview(id, adminUser);
    res.json({ success: true, message: result.message });
  } catch (err) {
    next(err);
  }
};

export const getPublicProductReviews = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const { page, limit, sort, filterVerified } = req.query;

    const result = await reviewBackendService.getPublicProductReviews(productId, {
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
      sort: sort as string,
      filterVerified: filterVerified === 'true',
    });

    res.json({
      success: true,
      data: result.reviews,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
        averageRating: result.averageRating,
        reviewCount: result.reviewCount,
        breakdown: result.breakdown,
      },
    });
  } catch (err) {
    next(err);
  }
};
