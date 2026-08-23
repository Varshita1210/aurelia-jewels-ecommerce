import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { paymentBackendService } from '../services/paymentBackendService.js';

export const createPaymentOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { orderId } = req.body;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    const result = await paymentBackendService.createPaymentOrder(orderId);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const verifyPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const result = await paymentBackendService.verifyPaymentSignature({
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    });

    res.json({ success: true, message: result.message, data: result.order });
  } catch (err) {
    next(err);
  }
};

export const retryPayment = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { orderId } = req.body;
    const result = await paymentBackendService.createPaymentOrder(orderId);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

export const handleWebhook = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const signature = (req.headers['x-razorpay-signature'] as string) || '';
    const rawBody = (req as any).rawBody || JSON.stringify(req.body);
    const result = await paymentBackendService.handleRazorpayWebhook(rawBody, signature);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const refundOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { amount, reason } = req.body;
    const result = await paymentBackendService.refundOrder(id, amount, reason, req.user);
    res.json({ success: true, message: result.message, data: result.refund });
  } catch (err) {
    next(err);
  }
};
