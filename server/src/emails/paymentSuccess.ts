export function renderPaymentSuccessEmail(order: any, payment: any): { subject: string; html: string } {
  return {
    subject: `Payment Confirmed - #${order.orderNumber} | Aurelia Jewels`,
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
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="brand">AURELIA</div>
            <div style="font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px;">FINE JEWELRY</div>
            <h2 style="font-size: 20px; font-weight: normal; margin-top: 16px;">Payment Confirmed</h2>
          </div>

          <p style="font-size: 14px; color: #444444; line-height: 1.6;">
            Dear ${order.firstName}, your payment of <strong>₹${(payment.amount || order.total).toLocaleString()}</strong> for order <strong>#${order.orderNumber}</strong> has been successfully processed.
          </p>

          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 16px; font-size: 13px; color: #166534; margin: 20px 0; border-radius: 2px;">
            <strong>Transaction Reference:</strong> ${payment.providerPaymentId || payment.providerOrderId || 'Razorpay Direct'}<br/>
            <strong>Provider:</strong> ${payment.provider || 'Razorpay'}<br/>
            <strong>Amount Paid:</strong> ₹${(payment.amount || order.total).toLocaleString()}<br/>
            <strong>Status:</strong> PAID & VERIFIED
          </div>

          <p style="font-size: 13px; color: #555555; line-height: 1.6;">
            Your piece is now being prepared in our vault. You will receive a dispatch email with live tracking details as soon as it ships.
          </p>
        </div>
      </body>
      </html>
    `,
  };
}
