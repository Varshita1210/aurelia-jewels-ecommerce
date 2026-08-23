import nodemailer from 'nodemailer';
import { prisma } from '../lib/prisma.js';
import { ENV } from '../config/env.js';

import { renderOrderConfirmationEmail } from '../emails/orderConfirmation.js';
import { renderCodOrderReceivedEmail } from '../emails/codOrderReceived.js';
import { renderPaymentSuccessEmail } from '../emails/paymentSuccess.js';
import { renderOrderShippedEmail } from '../emails/orderShipped.js';
import { renderOrderDeliveredEmail } from '../emails/orderDelivered.js';
import { renderOrderCancelledEmail } from '../emails/orderCancelled.js';
import { renderAdminNewOrderEmail } from '../emails/adminNewOrder.js';
import { renderWelcomeEmail } from '../emails/welcome.js';
import { renderPasswordResetEmail } from '../emails/passwordReset.js';

// Setup Nodemailer Transporter (Supports SMTP, Resend, or Dev Log Mode)
let transporter: nodemailer.Transporter | null = null;

if (ENV.EMAIL_PROVIDER_API_KEY) {
  transporter = nodemailer.createTransport({
    host: 'smtp.resend.com',
    port: 465,
    secure: true,
    auth: {
      user: 'resend',
      pass: ENV.EMAIL_PROVIDER_API_KEY,
    },
  });
}

export const emailBackendService = {
  /**
   * Core dispatch function with EmailLog database auditing and error isolation
   */
  async sendEmail(params: {
    to: string;
    subject: string;
    html: string;
    type: string;
    entityId?: string;
  }): Promise<boolean> {
    const { to, subject, html, type, entityId } = params;

    // Create EmailLog entry
    const emailLog = await prisma.emailLog.create({
      data: {
        type,
        recipient: to,
        entityId,
        status: 'PENDING',
        attempts: 1,
        lastAttemptAt: new Date(),
      },
    });

    try {
      if (transporter) {
        const info = await transporter.sendMail({
          from: ENV.EMAIL_FROM,
          to,
          subject,
          html,
        });

        await prisma.emailLog.update({
          where: { id: emailLog.id },
          data: {
            status: 'SENT',
            providerMessageId: info.messageId,
          },
        });
      } else {
        // Dev Console Log Mode when API key is empty
        console.log(`\n======================================================`);
        console.log(`[EMAIL SIMULATION] Type: ${type} | To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Entity ID: ${entityId || 'N/A'}`);
        console.log(`======================================================\n`);

        await prisma.emailLog.update({
          where: { id: emailLog.id },
          data: {
            status: 'SENT',
            providerMessageId: `mock-msg-${Date.now()}`,
          },
        });
      }
      return true;
    } catch (err: any) {
      console.error(`Email Delivery Error [${type} -> ${to}]:`, err.message);

      await prisma.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'FAILED',
          error: err.message || 'Unknown SMTP error',
        },
      });

      // DO NOT THROW! Order/payment state must remain successful even if email service fails!
      return false;
    }
  },

  // High-level event functions:
  async sendOrderConfirmation(order: any) {
    const recipient = order.guestEmail || order.user?.email;
    if (!recipient) return;

    if (order.paymentMethod === 'COD') {
      const email = renderCodOrderReceivedEmail(order);
      await this.sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html,
        type: 'ORDER_CONFIRMATION_COD',
        entityId: order.id,
      });
    } else {
      const email = renderOrderConfirmationEmail(order);
      await this.sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html,
        type: 'ORDER_CONFIRMATION',
        entityId: order.id,
      });
    }

    // Also dispatch Admin New Order notification email!
    await this.sendAdminNewOrderNotification(order);
  },

  async sendPaymentSuccess(order: any, payment: any) {
    const recipient = order.guestEmail || order.user?.email;
    if (!recipient) return;

    const email = renderPaymentSuccessEmail(order, payment);
    await this.sendEmail({
      to: recipient,
      subject: email.subject,
      html: email.html,
      type: 'PAYMENT_SUCCESS',
      entityId: order.id,
    });
  },

  async sendOrderStatusUpdate(order: any, newStatus: string) {
    const recipient = order.guestEmail || order.user?.email;
    if (!recipient) return;

    if (newStatus === 'Shipped') {
      const email = renderOrderShippedEmail(order);
      await this.sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html,
        type: 'ORDER_SHIPPED',
        entityId: order.id,
      });
    } else if (newStatus === 'Delivered') {
      const email = renderOrderDeliveredEmail(order);
      await this.sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html,
        type: 'ORDER_DELIVERED',
        entityId: order.id,
      });
    } else if (newStatus === 'Cancelled') {
      const email = renderOrderCancelledEmail(order);
      await this.sendEmail({
        to: recipient,
        subject: email.subject,
        html: email.html,
        type: 'ORDER_CANCELLED',
        entityId: order.id,
      });
    }
  },

  async sendAdminNewOrderNotification(order: any) {
    if (!ENV.ADMIN_NOTIFICATION_EMAIL) return;
    const email = renderAdminNewOrderEmail(order);
    await this.sendEmail({
      to: ENV.ADMIN_NOTIFICATION_EMAIL,
      subject: email.subject,
      html: email.html,
      type: 'ADMIN_NEW_ORDER',
      entityId: order.id,
    });
  },

  async sendWelcomeEmail(user: any) {
    if (!user.email) return;
    const email = renderWelcomeEmail(user);
    await this.sendEmail({
      to: user.email,
      subject: email.subject,
      html: email.html,
      type: 'WELCOME',
      entityId: user.id,
    });
  },

  async sendPasswordResetEmail(user: any, resetUrl: string) {
    if (!user.email) return;
    const email = renderPasswordResetEmail(user, resetUrl);
    await this.sendEmail({
      to: user.email,
      subject: email.subject,
      html: email.html,
      type: 'PASSWORD_RESET',
      entityId: user.id,
    });
  },
};
