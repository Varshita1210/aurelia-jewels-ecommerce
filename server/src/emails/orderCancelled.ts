export function renderOrderCancelledEmail(order: any, reason?: string, refundDetails?: string): { subject: string; html: string } {
  return {
    subject: `Order Cancelled - #${order.orderNumber} | Aurelia Jewels`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Georgia', serif; background-color: #faf8f5; color: #1a1a1a; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e8e2d5; padding: 32px; }
          .header { text-align: center; border-bottom: 1px solid #e53e3e; padding-bottom: 20px; margin-bottom: 24px; }
          .brand { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #1a1a1a; text-transform: uppercase; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand">AURELIA</div>
            <div style="font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px;">FINE JEWELRY</div>
            <h2 style="font-size: 20px; font-weight: normal; color: #c53030; margin-top: 16px;">Order Cancelled</h2>
          </div>

          <p style="font-size: 14px; color: #444444; line-height: 1.6;">
            Dear ${order.firstName}, order <strong>#${order.orderNumber}</strong> has been cancelled.
          </p>

          <div style="background: #fff5f5; border: 1px solid #feb2b2; padding: 16px; font-size: 13px; color: #9b2c2c; margin: 20px 0;">
            <strong>Cancellation Reason:</strong> ${reason || 'Customer or Concierge Cancellation'}<br/>
            ${refundDetails ? `<strong>Refund Details:</strong> ${refundDetails}` : ''}
          </div>

          <p style="font-size: 13px; color: #555555; line-height: 1.6;">
            If you have any questions or require assistance, please contact our concierge team at concierge@aureliajewels.com.
          </p>
        </div>
      </body>
      </html>
    `,
  };
}
