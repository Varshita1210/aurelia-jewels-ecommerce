export function renderOrderShippedEmail(order: any): { subject: string; html: string } {
  return {
    subject: `Your Order Has Shipped! - #${order.orderNumber} | Aurelia Jewels`,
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
          .cta-btn { display: inline-block; background: #1a1a1a; color: #ffffff !important; text-decoration: none; padding: 12px 28px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; margin-top: 24px; border-radius: 1px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand">AURELIA</div>
            <div style="font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px;">FINE JEWELRY</div>
            <h2 style="font-size: 20px; font-weight: normal; margin-top: 16px;">Your Order Has Shipped!</h2>
          </div>

          <p style="font-size: 14px; color: #444444; line-height: 1.6;">
            Dear ${order.firstName}, your fine jewelry piece from order <strong>#${order.orderNumber}</strong> has been handed to our insured courier partner and is on its way to you.
          </p>

          <div style="background: #faf8f5; border: 1px solid #eee8db; padding: 16px; font-size: 13px; line-height: 1.6; margin: 20px 0;">
            <strong>Carrier:</strong> ${order.carrier || 'Insured Armored Express'}<br/>
            <strong>Tracking Number:</strong> <span style="font-family: monospace; font-weight: bold;">${order.trackingNumber || 'AUR-TRK-982341'}</span><br/>
            <strong>Estimated Delivery:</strong> 2-3 Business Days
          </div>

          <div style="text-align: center;">
            <a href="http://localhost:5173/account/orders/${order.id || order.orderNumber}" class="cta-btn">Track Shipment Live</a>
          </div>
        </div>
      </body>
      </html>
    `,
  };
}
