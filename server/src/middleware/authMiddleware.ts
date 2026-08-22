import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { ENV } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { prisma } from '../lib/prisma.js';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: 'CUSTOMER' | 'ADMIN';
  };
}

export const requireAuth = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    const token =
      req.cookies?.token ||
      (authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null);

    if (!token) {
      throw new AppError('Authentication required. Please sign in.', 401);
    }

    // Support mock dev token or real JWT
    if (token.startsWith('mock-jwt-token-')) {
      const isDevAdmin = token.includes('admin');
      const mockUser = await prisma.user.findFirst({
        where: { role: isDevAdmin ? 'ADMIN' : 'CUSTOMER' },
      });

      if (mockUser) {
        req.user = { id: mockUser.id, email: mockUser.email, role: mockUser.role };
        return next();
      }
    }

    const decoded = jwt.verify(token, ENV.JWT_SECRET) as { id: string; email: string; role: 'CUSTOMER' | 'ADMIN' };
    req.user = decoded;
    next();
  } catch (err) {
    next(new AppError('Invalid or expired authentication token.', 401));
  }
};

export const requireAdmin = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.user || req.user.role !== 'ADMIN') {
    return next(new AppError('Forbidden. Administrative privileges required.', 403));
  }
  next();
};
