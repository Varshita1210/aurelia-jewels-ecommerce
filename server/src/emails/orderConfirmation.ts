export function renderOrderConfirmationEmail(order: any): { subject: string; html: string } {
  const itemsHtml = (order.items || [])
    .map(
      (item: any) => `
    <tr>
      <td style="padding: 12px 0; border-bottom: 1px solid #f0ece1;">
        <strong style="color: #1a1a1a; font-size: 14px;">${item.productName}</strong>
        ${item.sku ? `<br/><span style="font-size: 11px; color: #888888;">SKU: ${item.sku}</span>` : ''}
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid #f0ece1; text-align: center; font-size: 14px; color: #555555;">
        ${item.quantity}
      </td>
      <td style="padding: 12px 0; border-bottom: 1px solid #f0ece1; text-align: right; font-size: 14px; font-weight: 600; color: #1a1a1a;">
        ₹${(item.totalPrice || item.unitPrice * item.quantity).toLocaleString()}
      </td>
    </tr>
  `
    )
    .join('');

  return {
    subject: `Order Confirmed - #${order.orderNumber} | Aurelia Jewels`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Georgia', serif; background-color: #faf8f5; color: #1a1a1a; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e8e2d5; padding: 32px; border-radius: 2px; }
          .header { text-align: center; border-bottom: 1px solid #d4af37; padding-bottom: 20px; margin-bottom: 24px; }
          .brand { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #1a1a1a; text-transform: uppercase; }
          .subbrand { font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px; }
          .title { font-size: 20px; font-weight: normal; color: #1a1a1a; margin-top: 16px; }
          .details-box { background: #faf8f5; border: 1px solid #eee8db; padding: 16px; margin: 20px 0; font-size: 13px; line-height: 1.6; }
          .table { width: 100%; border-collapse: collapse; margin-top: 16px; }
          .total-row { font-size: 16px; font-weight: bold; color: #1a1a1a; text-align: right; padding-top: 16px; }
          .cta-btn { display: inline-block; background: #1a1a1a; color: #ffffff !important; text-decoration: none; padding: 12px 28px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; margin-top: 24px; border-radius: 1px; }
          .footer { text-align: center; font-size: 11px; color: #888888; margin-top: 32px; border-top: 1px solid #f0ece1; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand">AURELIA</div>
            <div class="subbrand">FINE JEWELRY</div>
            <div class="title">Thank you for your order, ${order.firstName}!</div>
          </div>

          <p style="font-size: 14px; line-height: 1.6; color: #444444;">
            We are delighted to confirm that your order <strong>#${order.orderNumber}</strong> has been received and is being prepared with utmost concierge care.
          </p>

          <div class="details-box">
            <strong>Order Details:</strong><br/>
            Order Number: #${order.orderNumber}<br/>
            Date: ${new Date(order.createdAt || Date.now()).toLocaleDateString()}<br/>
            Payment Method: ${order.paymentMethod || 'Razorpay Online'}<br/>
            Payment Status: <span style="color: #2e7d32; font-weight: bold;">${order.paymentStatus || 'PAID'}</span>
          </div>

          <table class="table">
            <thead>
              <tr style="font-size: 11px; text-transform: uppercase; letter-spacing: 1px; color: #888888; border-bottom: 2px solid #e8e2d5;">
                <th style="text-align: left; padding-bottom: 8px;">Item</th>
                <th style="text-align: center; padding-bottom: 8px;">Qty</th>
                <th style="text-align: right; padding-bottom: 8px;">Price</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div style="margin-top: 20px; border-top: 1px solid #e8e2d5; padding-top: 12px; font-size: 13px; color: #444444;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Subtotal:</span>
              <span style="font-weight: 600;">₹${(order.subtotal || 0).toLocaleString()}</span>
            </div>
            ${order.discount ? `
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #2e7d32;">
              <span>Discount (${order.couponCode || 'Coupon'}):</span>
              <span>-₹${order.discount.toLocaleString()}</span>
            </div>` : ''}
            <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
              <span>Insured Shipping:</span>
              <span>${order.shipping === 0 ? 'Complimentary' : `₹${order.shipping}`}</span>
            </div>
            <div class="total-row" style="display: flex; justify-content: space-between; border-top: 2px solid #1a1a1a; padding-top: 8px; margin-top: 8px;">
              <span>Total:</span>
              <span>₹${(order.total || 0).toLocaleString()}</span>
            </div>
          </div>

          <div style="text-align: center;">
            <a href="http://localhost:5173/account/orders/${order.id || order.orderNumber}" class="cta-btn">View Your Order</a>
          </div>

          <div class="footer">
            &copy; ${new Date().getFullYear()} Aurelia Jewels Inc. All rights reserved.<br/>
            740 Fifth Avenue, Suite 1200, New York, NY 10019 &bull; concierge@aureliajewels.com
          </div>
        </div>
      </body>
      </html>
    `,
  };
}
