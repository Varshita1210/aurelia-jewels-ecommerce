import { Request, Response, NextFunction } from 'express';
import { orderBackendService } from '../services/orderBackendService.js';
import { createOrderSchema } from '../validators/index.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = createOrderSchema.parse(req.body);
    const order = await orderBackendService.createOrder({
      ...validated,
      userId: req.user?.id,
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.id;
    const orders = await orderBackendService.getOrders(userId);

    res.json({
      success: true,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const order = await orderBackendService.getOrder(id);

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};
