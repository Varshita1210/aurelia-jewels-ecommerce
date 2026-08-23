export function renderWelcomeEmail(user: any): { subject: string; html: string } {
  return {
    subject: `Welcome to Aurelia Jewels`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Georgia', serif; background-color: #faf8f5; color: #1a1a1a; margin: 0; padding: 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e8e2d5; padding: 32px; text-align: center; }
          .brand { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #1a1a1a; text-transform: uppercase; }
          .cta-btn { display: inline-block; background: #1a1a1a; color: #ffffff !important; text-decoration: none; padding: 12px 28px; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 2px; margin-top: 24px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="brand">AURELIA</div>
          <div style="font-size: 9px; letter-spacing: 4px; color: #d4af37; text-transform: uppercase; margin-top: 4px; border-bottom: 1px solid #d4af37; padding-bottom: 16px;">FINE JEWELRY</div>

          <h2 style="font-size: 22px; font-weight: normal; margin-top: 24px;">Welcome to our circle, ${user.firstName}!</h2>

          <p style="font-size: 14px; color: #555555; line-height: 1.7; max-w: 480px; margin: 16px auto;">
            We are honored to welcome you to Aurelia Jewels. Explore our hand-curated fine jewelry collections, save items to your wishlist, and enjoy complimentary insured worldwide delivery.
          </p>

          <a href="http://localhost:5173/shop" class="cta-btn">Discover Collection</a>
        </div>
      </body>
      </html>
    `,
  };
}
