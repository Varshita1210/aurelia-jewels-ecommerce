import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';

export const inventoryService = {
  /**
   * Deduct stock for order items
   */
  async deductStockForOrder(items: Array<{ productId: string; quantity: number }>, tx?: any) {
    const db = tx || prisma;
    for (const item of items) {
      const product = await db.product.findUnique({ where: { id: item.productId } });
      if (product) {
        const resultingStock = Math.max(0, product.stock - item.quantity);
        await db.product.update({
          where: { id: item.productId },
          data: { stock: resultingStock },
        });
      }
    }
  },

  /**
   * Restore stock for cancelled order items
   */
  async restoreStockForOrder(orderId: string, tx?: any) {
    const db = tx || prisma;
    const orderItems = await db.orderItem.findMany({
      where: { orderId },
    });

    for (const item of orderItems) {
      const product = await db.product.findUnique({ where: { id: item.productId } });
      if (product) {
        await db.product.update({
          where: { id: item.productId },
          data: { stock: product.stock + item.quantity },
        });
      }
    }
  },
};
