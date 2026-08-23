export function renderCodOrderReceivedEmail(order: any): { subject: string; html: string } {
  return {
    subject: `Order Received (Cash on Delivery) - #${order.orderNumber} | Aurelia Jewels`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Georgia', serif; background-color: #faf8f5; color: #1a1a1a; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e8e2d5; padding: 32px; }
          .header { text-align: center; border-bottom: 1px solid #d4af37; padding-bottom: 20px; margin-bottom: 24px; }
          .brand { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #1a1a1a; text-transform: uppercase; }
          .notice-box { bg-color: #fff8e1; border: 1px solid #ffe082; padding: 16px; font-size: 13px; color: #795548; margin: 20px 0; }
          .cta-btn { display: inline-block; background: #1a1a1a; color: #ffffff !important; text-decoration: none; padding: 12px 28px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; border-radius: 1px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand">AURELIA</div>
            <div style="font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px;">FINE JEWELRY</div>
            <h2 style="font-size: 20px; font-weight: normal; margin-top: 16px;">Order Received: #${order.orderNumber}</h2>
          </div>

          <p style="font-size: 14px; color: #444444; line-height: 1.6;">
            Dear ${order.firstName}, thank you for placing your order with Aurelia Jewels.
          </p>

          <div style="background: #faf8f5; border: 1px solid #eee8db; padding: 16px; font-size: 13px; line-height: 1.6; margin: 20px 0;">
            <strong>Payment Method:</strong> Cash on Delivery (COD)<br/>
            <strong>Total Due at Delivery:</strong> ₹${(order.total || 0).toLocaleString()}<br/>
            <strong>Status:</strong> Order Confirmed (Pending Cash Collection on Delivery)
          </div>

          <p style="font-size: 13px; color: #555555; line-height: 1.6;">
            Our courier agent will contact you prior to delivery. Please ensure exact cash of <strong>₹${(order.total || 0).toLocaleString()}</strong> is ready upon arrival.
          </p>

          <div style="text-align: center; margin-top: 24px;">
            <a href="http://localhost:5173/account/orders/${order.id || order.orderNumber}" class="cta-btn">Track Order Status</a>
          </div>
        </div>
      </body>
      </html>
    `,
  };
}
