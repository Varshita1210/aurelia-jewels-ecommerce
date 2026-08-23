import crypto from 'crypto';
import { prisma } from '../lib/prisma.js';
import { ENV } from '../config/env.js';
import { razorpayClient } from '../config/razorpay.js';
import { AppError } from '../utils/errors.js';
import { emailBackendService } from './emailBackendService.js';
import { auditLogService } from './auditLogService.js';

export const paymentBackendService = {
  /**
   * Create Razorpay Order in Paise minor units (1 INR = 100 Paise)
   */
  async createPaymentOrder(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, payments: true },
    });

    if (!order) {
      throw new AppError('Order not found for payment processing', 404);
    }

    if (order.paymentStatus === 'PAID') {
      throw new AppError('This order has already been paid.', 400);
    }

    // Convert INR to Paise minor unit
    const amountInPaise = Math.round(order.total * 100);
    const currency = 'INR';

    let razorpayOrderId = `rzp_order_mock_${Date.now()}`;

    // Execute Razorpay SDK Order Creation if credentials exist
    if (razorpayClient && ENV.RAZORPAY_KEY_ID && ENV.RAZORPAY_KEY_SECRET) {
      try {
        const rzpOrder = await razorpayClient.orders.create({
          amount: amountInPaise,
          currency,
          receipt: order.orderNumber,
          notes: { orderId: order.id, customerEmail: order.guestEmail || '' },
        });
        razorpayOrderId = rzpOrder.id;
      } catch (err: any) {
        console.error('Razorpay SDK Order Error:', err);
        throw new AppError(`Razorpay Order Creation Failed: ${err.message || 'SDK Error'}`, 500);
      }
    }

    // Persist / Update Payment Record in DB
    let payment = await prisma.payment.findFirst({ where: { orderId: order.id } });
    if (payment) {
      payment = await prisma.payment.update({
        where: { id: payment.id },
        data: {
          provider: 'Razorpay',
          providerOrderId: razorpayOrderId,
          amount: order.total,
          currency,
          status: 'PENDING',
        },
      });
    } else {
      payment = await prisma.payment.create({
        data: {
          orderId: order.id,
          provider: 'Razorpay',
          providerOrderId: razorpayOrderId,
          amount: order.total,
          currency,
          status: 'PENDING',
        },
      });
    }

    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId,
      amount: amountInPaise,
      displayAmount: order.total,
      currency,
      keyId: ENV.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
    };
  },

  /**
   * Verify Razorpay Payment Signature (HMAC-SHA256)
   */
  async verifyPaymentSignature(params: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = params;

    if (!razorpayOrderId || !razorpayPaymentId) {
      throw new AppError('Invalid payment verification parameters', 400);
    }

    // Find local Payment & Order
    const payment = await prisma.payment.findFirst({
      where: { providerOrderId: razorpayOrderId },
      include: { order: { include: { items: true, user: true } } },
    });

    if (!payment || !payment.order) {
      throw new AppError('Associated order for payment verification not found', 404);
    }

    // Idempotency: If already paid, return clean success
    if (payment.status === 'PAID' && payment.order.paymentStatus === 'PAID') {
      return { success: true, order: payment.order, message: 'Payment already verified' };
    }

    // Perform Server-Side Signature Verification if secrets are configured
    if (ENV.RAZORPAY_KEY_SECRET) {
      const generatedSignature = crypto
        .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex');

      if (generatedSignature !== razorpaySignature) {
        // Mark payment failed
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'FAILED', failureReason: 'Invalid signature mismatch' },
        });
        throw new AppError('Payment signature verification failed. Invalid transaction signature.', 400);
      }
    }

    // Update Payment & Order Status to PAID & Confirmed
    const updatedPayment = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PAID',
        providerPaymentId: razorpayPaymentId,
        providerSignature: razorpaySignature,
      },
    });

    const updatedOrder = await prisma.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: 'PAID',
        orderStatus: 'Confirmed',
      },
      include: { items: true, user: true },
    });

    // Clear Customer Cart
    if (updatedOrder.userId) {
      await prisma.cartItem.deleteMany({
        where: { cart: { userId: updatedOrder.userId } },
      });
    }

    // Dispatch Asynchronous Email Notifications
    emailBackendService.sendOrderConfirmation(updatedOrder);
    emailBackendService.sendPaymentSuccess(updatedOrder, updatedPayment);

    return {
      success: true,
      message: 'Payment verified and order confirmed successfully',
      order: updatedOrder,
    };
  },

  /**
   * Handle Razorpay Webhook Events
   */
  async handleRazorpayWebhook(rawBody: string, signature: string) {
    if (ENV.RAZORPAY_WEBHOOK_SECRET) {
      const expectedSignature = crypto
        .createHmac('sha256', ENV.RAZORPAY_WEBHOOK_SECRET)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        throw new AppError('Invalid webhook signature', 400);
      }
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    if (event === 'payment.captured' || event === 'order.paid') {
      const entity = payload.payload.payment.entity;
      const razorpayOrderId = entity.order_id;
      const razorpayPaymentId = entity.id;

      const payment = await prisma.payment.findFirst({
        where: { providerOrderId: razorpayOrderId },
        include: { order: { include: { items: true, user: true } } },
      });

      if (payment && payment.status !== 'PAID') {
        await prisma.payment.update({
          where: { id: payment.id },
          data: { status: 'PAID', providerPaymentId: razorpayPaymentId },
        });

        const order = await prisma.order.update({
          where: { id: payment.orderId },
          data: { paymentStatus: 'PAID', orderStatus: 'Confirmed' },
          include: { items: true, user: true },
        });

        emailBackendService.sendOrderConfirmation(order);
      }
    }

    return { received: true };
  },

  /**
   * Process Admin Refund via Razorpay SDK & Record Refund model
   */
  async refundOrder(orderId: string, amount?: number, reason?: string, adminUser?: { id: string }) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payments: true },
    });

    if (!order) throw new AppError('Order not found', 404);

    const paidPayment = order.payments.find((p) => p.status === 'PAID');
    if (!paidPayment) {
      throw new AppError('No paid transaction found for this order', 400);
    }

    const refundAmount = amount || order.total;
    let providerRefundId = `ref_mock_${Date.now()}`;

    // Execute Razorpay Refund SDK
    if (razorpayClient && paidPayment.providerPaymentId) {
      try {
        const rzpRefund = await razorpayClient.payments.refund(paidPayment.providerPaymentId, {
          amount: Math.round(refundAmount * 100),
          notes: { reason: reason || 'Admin refund' },
        });
        providerRefundId = rzpRefund.id;
      } catch (err: any) {
        console.error('Razorpay Refund Error:', err);
        throw new AppError(`Razorpay Refund Failed: ${err.message}`, 500);
      }
    }

    // Persist Refund Record
    const refund = await prisma.refund.create({
      data: {
        orderId: order.id,
        paymentId: paidPayment.id,
        providerRefundId,
        amount: refundAmount,
        currency: 'INR',
        reason: reason || 'Customer requested refund',
        status: 'PROCESSED',
      },
    });

    // Update Payment & Order Status
    await prisma.payment.update({
      where: { id: paidPayment.id },
      data: { status: 'REFUNDED' },
    });

    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: 'REFUNDED' },
      include: { items: true, user: true },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'ORDER_REFUNDED',
        entityType: 'Order',
        entityId: order.id,
        metadata: { amount: refundAmount, refundId: refund.id },
      });
    }

    // Send Cancellation & Refund Email
    emailBackendService.sendOrderStatusUpdate(updatedOrder, 'Cancelled');

    return { success: true, message: 'Refund processed successfully', refund };
  },
};
