import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { couponBackendService } from '../services/couponBackendService.js';

export const getCoupons = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, status } = req.query;
    const coupons = await couponBackendService.getCoupons({
      search: search as string,
      status: status as any,
    });
    res.json({ success: true, data: coupons });
  } catch (err) {
    next(err);
  }
};

export const getCouponById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const coupon = await couponBackendService.getCouponById(id);
    res.json({ success: true, data: coupon });
  } catch (err) {
    next(err);
  }
};

export const createCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const coupon = await couponBackendService.createCoupon(req.body, req.user);
    res.status(201).json({
      success: true,
      message: `Coupon "${coupon.code}" created successfully`,
      data: coupon,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const updated = await couponBackendService.updateCoupon(id, req.body, req.user);
    res.json({
      success: true,
      message: `Coupon "${updated.code}" updated successfully`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deactivateCoupon = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const deactivated = await couponBackendService.deactivateCoupon(id, req.user);
    res.json({
      success: true,
      message: `Coupon "${deactivated.code}" deactivated`,
      data: deactivated,
    });
  } catch (err) {
    next(err);
  }
};

export const validateCoupon = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code, subtotal, userId, items } = req.body;
    if (!code) {
      return res.status(400).json({ success: false, message: 'Promo code is required.' });
    }
    const result = await couponBackendService.validateCoupon({
      code,
      subtotal: Number(subtotal || 0),
      userId,
      items,
    });
    res.json({
      success: true,
      message: `Coupon "${result.code}" applied! You saved ₹${result.calculatedDiscount.toLocaleString()}`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
