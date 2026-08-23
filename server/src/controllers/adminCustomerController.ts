import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { adminCustomerService } from '../services/adminCustomerService.js';

export const getCustomers = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, status, activity, page, limit, sort } = req.query;

    const result = await adminCustomerService.getCustomers({
      search: search as string,
      status: status as any,
      activity: activity as any,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 15,
      sort: sort as string,
    });

    res.json({
      success: true,
      data: result.customers,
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

export const getCustomerById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await adminCustomerService.getCustomerById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, data: customer });
  } catch (err) {
    next(err);
  }
};

export const toggleCustomerSuspension = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { isSuspended, reason } = req.body;
    const adminUser = req.user || { id: 'admin', email: 'admin@aurelia.com' };

    const result = await adminCustomerService.toggleCustomerSuspension(id, isSuspended, adminUser, reason);
    res.json({
      success: true,
      message: isSuspended ? `Customer ${result.name} suspended` : `Customer ${result.name} reactivated`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

export const getCustomerOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await adminCustomerService.getCustomerById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, data: customer.orders });
  } catch (err) {
    next(err);
  }
};

export const getCustomerAddresses = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const customer = await adminCustomerService.getCustomerById(id);
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Customer not found' });
    }
    res.json({ success: true, data: customer.addresses });
  } catch (err) {
    next(err);
  }
};
