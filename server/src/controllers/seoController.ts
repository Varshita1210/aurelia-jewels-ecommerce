import { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { ENV } from '../config/env.js';

export const getSitemapXml = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const baseUrl = ENV.FRONTEND_URL || 'http://localhost:5173';

    // Fetch published products, categories, collections
    const [products, categories, collections] = await Promise.all([
      prisma.product.findMany({
        where: { isPublished: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.category.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
      prisma.collection.findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      }),
    ]);

    const staticRoutes = ['', '/shop', '/collections', '/about'];

    const urlsXml = [
      ...staticRoutes.map(
        (path) => `
  <url>
    <loc>${baseUrl}${path}</loc>
    <changefreq>daily</changefreq>
    <priority>${path === '' ? '1.0' : '0.8'}</priority>
  </url>`
      ),
      ...products.map(
        (p) => `
  <url>
    <loc>${baseUrl}/product/${p.slug}</loc>
    <lastmod>${new Date(p.updatedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
      ),
      ...categories.map(
        (c) => `
  <url>
    <loc>${baseUrl}/shop/${c.slug}</loc>
    <lastmod>${new Date(c.updatedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
      ),
      ...collections.map(
        (col) => `
  <url>
    <loc>${baseUrl}/collections/${col.slug}</loc>
    <lastmod>${new Date(col.updatedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
      ),
    ].join('');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.send(xml);
  } catch (err) {
    next(err);
  }
};

export const getRobotsTxt = (req: Request, res: Response) => {
  const baseUrl = ENV.FRONTEND_URL || 'http://localhost:5173';
  const content = `User-agent: *
Disallow: /admin/
Disallow: /account/
Disallow: /cart
Disallow: /checkout
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml`;

  res.header('Content-Type', 'text/plain');
  res.send(content);
};
