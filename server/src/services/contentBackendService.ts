import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { auditLogService } from './auditLogService.js';

export const contentBackendService = {
  /**
   * Get all content blocks for admin overview
   */
  async getAllBlocks() {
    return prisma.contentBlock.findMany({
      orderBy: [{ sortOrder: 'asc' }, { updatedAt: 'desc' }],
    });
  },

  /**
   * Get single block by key
   */
  async getBlockByKey(key: string) {
    return prisma.contentBlock.findUnique({ where: { key } });
  },

  /**
   * Upsert content block by key
   */
  async upsertBlock(data: {
    key: string;
    type: string;
    title?: string;
    subtitle?: string;
    content?: string;
    imageUrl?: string;
    mobileImageUrl?: string;
    ctaText?: string;
    ctaUrl?: string;
    metadata?: any;
    status?: string;
    isActive?: boolean;
    startsAt?: string | null;
    expiresAt?: string | null;
    sortOrder?: number;
  }, adminUser?: { id: string }) {
    if (!data.key || !data.type) {
      throw new AppError('Key and Type are required fields for CMS blocks.', 400);
    }

    const block = await prisma.contentBlock.upsert({
      where: { key: data.key },
      create: {
        key: data.key,
        type: data.type,
        title: data.title || null,
        subtitle: data.subtitle || null,
        content: data.content || null,
        imageUrl: data.imageUrl || null,
        mobileImageUrl: data.mobileImageUrl || null,
        ctaText: data.ctaText || null,
        ctaUrl: data.ctaUrl || null,
        metadata: data.metadata || {},
        status: data.status || 'PUBLISHED',
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : true,
        startsAt: data.startsAt ? new Date(data.startsAt) : null,
        expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
        sortOrder: data.sortOrder || 0,
      },
      update: {
        type: data.type,
        title: data.title !== undefined ? data.title : undefined,
        subtitle: data.subtitle !== undefined ? data.subtitle : undefined,
        content: data.content !== undefined ? data.content : undefined,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl : undefined,
        mobileImageUrl: data.mobileImageUrl !== undefined ? data.mobileImageUrl : undefined,
        ctaText: data.ctaText !== undefined ? data.ctaText : undefined,
        ctaUrl: data.ctaUrl !== undefined ? data.ctaUrl : undefined,
        metadata: data.metadata !== undefined ? data.metadata : undefined,
        status: data.status || undefined,
        isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
        startsAt: data.startsAt !== undefined ? (data.startsAt ? new Date(data.startsAt) : null) : undefined,
        expiresAt: data.expiresAt !== undefined ? (data.expiresAt ? new Date(data.expiresAt) : null) : undefined,
        sortOrder: data.sortOrder !== undefined ? Number(data.sortOrder) : undefined,
      },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'CONTENT_BLOCK_SAVED',
        entityType: 'ContentBlock',
        entityId: block.id,
        metadata: { key: block.key, type: block.type },
      });
    }

    return block;
  },

  /**
   * Delete content block
   */
  async deleteBlock(key: string, adminUser?: { id: string }) {
    const block = await prisma.contentBlock.findUnique({ where: { key } });
    if (!block) throw new AppError('Content block not found', 404);

    await prisma.contentBlock.delete({ where: { key } });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'CONTENT_BLOCK_DELETED',
        entityType: 'ContentBlock',
        entityId: key,
      });
    }

    return { success: true, message: `Content block "${key}" deleted` };
  },

  /**
   * Fetch aggregated active content for public Storefront homepage
   * Strictly filters active & scheduled valid blocks (currentDate >= startsAt and currentDate <= expiresAt)
   */
  async getPublicHomeContent() {
    const now = new Date();

    const blocks = await prisma.contentBlock.findMany({
      where: {
        isActive: true,
        status: 'PUBLISHED',
      },
      orderBy: { sortOrder: 'asc' },
    });

    // Filter date-scheduled blocks
    const validBlocks = blocks.filter((b) => {
      if (b.startsAt && now < b.startsAt) return false;
      if (b.expiresAt && now > b.expiresAt) return false;
      return true;
    });

    const hero = validBlocks.find((b) => b.type === 'hero' || b.key === 'homepage-hero');
    const announcement = validBlocks.find((b) => b.type === 'announcement' || b.key === 'announcement-bar');
    const banners = validBlocks.filter((b) => b.type === 'banner');
    const about = validBlocks.find((b) => b.type === 'about' || b.key === 'about-section');
    const footer = validBlocks.find((b) => b.type === 'footer' || b.key === 'footer-content');
    const seo = validBlocks.find((b) => b.type === 'seo' || b.key === 'seo-homepage');

    // Featured collections block metadata contains selected collection IDs
    const featuredBlock = validBlocks.find((b) => b.type === 'featured_collections' || b.key === 'featured-collections');

    let collections: any[] = [];
    if (featuredBlock && (featuredBlock.metadata as any)?.collectionIds?.length > 0) {
      const ids: string[] = (featuredBlock.metadata as any).collectionIds;
      collections = await prisma.collection.findMany({
        where: { id: { in: ids }, isActive: true },
      });
    } else {
      collections = await prisma.collection.findMany({
        where: { isActive: true },
        take: 3,
      });
    }

    return {
      hero: hero ? {
        heading: hero.title || 'Timeless pieces, made for every chapter.',
        subheading: hero.subtitle || 'Handcrafted fine jewelry designed to celebrate life\'s unforgettable moments.',
        ctaText: hero.ctaText || 'Explore Collection',
        ctaUrl: hero.ctaUrl || '/shop',
        desktopImage: hero.imageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop',
        mobileImage: hero.mobileImageUrl || hero.imageUrl || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=2070&auto=format&fit=crop',
      } : null,

      announcement: announcement ? {
        message: announcement.content || 'Complimentary insured shipping on all orders above ₹5,000.',
        ctaUrl: announcement.ctaUrl || '/shop',
        isActive: announcement.isActive,
      } : null,

      banners: banners.map((b) => ({
        id: b.id,
        key: b.key,
        title: b.title,
        subtitle: b.subtitle,
        content: b.content,
        ctaText: b.ctaText,
        ctaUrl: b.ctaUrl,
        imageUrl: b.imageUrl,
      })),

      featuredCollections: collections,

      about: about ? {
        heading: about.title || 'Craftsmanship & Elegance',
        description: about.content || 'At Aurelia Jewels, every piece is ethically sourced and meticulously handcrafted by master artisans to deliver timeless luxury that lasts a lifetime.',
        imageUrl: about.imageUrl || 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1000&auto=format&fit=crop',
        ctaText: about.ctaText || 'Read Our Story',
        ctaUrl: about.ctaUrl || '/about',
      } : null,

      footer: footer ? {
        description: footer.content || 'Aurelia Jewels is a premier fine jewelry house offering ethically crafted luxury designs.',
        email: (footer.metadata as any)?.email || 'concierge@aureliajewels.com',
        phone: (footer.metadata as any)?.phone || '+1 (800) 555-AURELIA',
        address: (footer.metadata as any)?.address || '740 Fifth Avenue, Suite 1200, New York, NY 10019',
        socialLinks: (footer.metadata as any)?.socialLinks || {
          instagram: 'https://instagram.com',
          facebook: 'https://facebook.com',
          pinterest: 'https://pinterest.com',
          youtube: 'https://youtube.com',
        },
      } : null,

      seo: seo ? {
        title: seo.title || 'Aurelia Jewels | Fine Handcrafted Luxury Jewelry',
        description: seo.content || 'Discover ethically sourced diamond rings, gold necklaces, and fine gemstone jewelry crafted with perfection.',
      } : null,
    };
  },
};
