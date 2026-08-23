import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { adminOrderService } from '../services/adminOrderService.js';

export const getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, orderStatus, paymentStatus, deliveryMethod, dateFilter, dateFrom, dateTo, page, limit, sort } = req.query;

    const result = await adminOrderService.getOrders({
      search: search as string,
      orderStatus: orderStatus as string,
      paymentStatus: paymentStatus as string,
      deliveryMethod: deliveryMethod as string,
      dateFilter: dateFilter as any,
      dateFrom: dateFrom as string,
      dateTo: dateTo as string,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 15,
      sort: sort as string,
    });

    res.json({
      success: true,
      data: result.orders,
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

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const order = await adminOrderService.getOrderById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    res.json({ success: true, data: order });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, note } = req.body;
    const adminUser = req.user || { id: 'admin', email: 'admin@aurelia.com' };

    const updated = await adminOrderService.updateOrderStatus(id, status, adminUser, note);
    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const addOrderNote = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { note } = req.body;
    const adminUser = req.user || { id: 'admin', email: 'admin@aurelia.com' };

    const createdNote = await adminOrderService.addOrderNote(id, adminUser, note);
    res.status(201).json({
      success: true,
      message: 'Admin note added',
      data: createdNote,
    });
  } catch (err) {
    next(err);
  }
};

export const refundOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminUser = req.user || { id: 'admin', email: 'admin@aurelia.com' };

    const result = await adminOrderService.refundOrder(id, adminUser, reason);
    res.json({
      success: true,
      message: 'Order refund recorded successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const adminUser = req.user || { id: 'admin', email: 'admin@aurelia.com' };

    const result = await adminOrderService.cancelOrder(id, adminUser, reason);
    res.json({
      success: true,
      message: 'Order cancelled and stock restored to inventory',
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const exportOrdersCsv = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const csvData = await adminOrderService.exportOrdersCsv();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="aurelia_orders_export.csv"');
    res.status(200).send(csvData);
  } catch (err) {
    next(err);
  }
};
