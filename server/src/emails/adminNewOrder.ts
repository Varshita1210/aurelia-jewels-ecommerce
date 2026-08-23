export function renderAdminNewOrderEmail(order: any): { subject: string; html: string } {
  return {
    subject: `🚨 Admin Alert: New Order #${order.orderNumber} (₹${(order.total || 0).toLocaleString()})`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: sans-serif; background-color: #f4f4f5; color: #18181b; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e4e4e7; padding: 24px; border-radius: 4px; }
          .header { border-bottom: 2px solid #18181b; padding-bottom: 12px; margin-bottom: 16px; }
          .cta-btn { display: inline-block; background: #d4af37; color: #18181b !important; text-decoration: none; padding: 10px 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; border-radius: 2px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h2 style="margin: 0; font-size: 18px; color: #18181b;">Aurelia Storefront: New Order Alert</h2>
          </div>

          <p style="font-size: 14px; margin-bottom: 16px;">
            A new customer order has been placed on the storefront:
          </p>

          <div style="background: #f4f4f5; padding: 16px; border-radius: 4px; font-size: 13px; line-height: 1.6; margin-bottom: 16px;">
            <strong>Order Number:</strong> #${order.orderNumber}<br/>
            <strong>Customer:</strong> ${order.firstName} ${order.lastName} (${order.guestEmail || order.user?.email || 'Customer'})<br/>
            <strong>Total Amount:</strong> ₹${(order.total || 0).toLocaleString()}<br/>
            <strong>Payment Method:</strong> ${order.paymentMethod}<br/>
            <strong>Payment Status:</strong> ${order.paymentStatus}
          </div>

          <div style="text-align: center; margin-top: 20px;">
            <a href="http://localhost:5173/admin/orders/${order.id || order.orderNumber}" class="cta-btn">Open Order in Admin Panel</a>
          </div>
        </div>
      </body>
      </html>
    `,
  };
}
