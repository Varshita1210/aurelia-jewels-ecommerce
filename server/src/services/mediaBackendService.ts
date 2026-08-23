import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';
import { cloudinaryService } from './cloudinaryService.js';
import { auditLogService } from './auditLogService.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const mediaBackendService = {
  /**
   * Upload single image file buffer to Cloudinary & store Media metadata in DB
   */
  async uploadFile(
    file: { buffer: Buffer; originalname: string; mimetype: string; size: number },
    folder = 'aurelia/products',
    adminUser?: { id: string }
  ) {
    if (!file || !file.buffer) {
      throw new AppError('No image file provided for upload.', 400);
    }

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype.toLowerCase())) {
      throw new AppError('Invalid image format. Allowed formats: JPG, PNG, WEBP.', 400);
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      throw new AppError('Image size must be less than 10MB.', 400);
    }

    // Upload to Cloudinary
    const cloudRes = await cloudinaryService.uploadImageBuffer(
      file.buffer,
      file.originalname,
      folder
    );

    // Save Media model record in PostgreSQL
    const media = await prisma.media.create({
      data: {
        publicId: cloudRes.publicId,
        url: cloudRes.url,
        secureUrl: cloudRes.secureUrl,
        resourceType: 'image',
        format: cloudRes.format,
        width: cloudRes.width,
        height: cloudRes.height,
        bytes: cloudRes.bytes,
        originalFilename: cloudRes.originalFilename,
        folder,
      },
    });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'MEDIA_UPLOADED',
        entityType: 'Media',
        entityId: media.id,
        metadata: { publicId: media.publicId, secureUrl: media.secureUrl },
      });
    }

    return media;
  },

  /**
   * Get Media Library list with search, format filter, pagination, and Usage detection!
   */
  async getMediaList(params?: { search?: string; format?: string; folder?: string; page?: number; limit?: number }) {
    const where: any = {};
    if (params?.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { originalFilename: { contains: q, mode: 'insensitive' } },
        { publicId: { contains: q, mode: 'insensitive' } },
        { folder: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (params?.format && params.format !== 'all') {
      where.format = params.format;
    }

    if (params?.folder && params.folder !== 'all') {
      where.folder = params.folder;
    }

    const page = params?.page || 1;
    const limit = params?.limit || 20;

    const [mediaItems, total] = await Promise.all([
      prisma.media.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          productImages: { select: { product: { select: { id: true, name: true, slug: true } } } },
        },
      }),
      prisma.media.count({ where }),
    ]);

    // Inspect usage across categories, collections, and CMS content blocks
    const formatted = await Promise.all(
      mediaItems.map(async (m) => {
        const usageList: string[] = [];

        // Product usage
        if (m.productImages && m.productImages.length > 0) {
          m.productImages.forEach((pi) => {
            if (pi.product?.name) usageList.push(`Product: ${pi.product.name}`);
          });
        }

        // Category usage
        const category = await prisma.category.findFirst({ where: { image: m.secureUrl } });
        if (category) usageList.push(`Category: ${category.name}`);

        // Collection usage
        const collection = await prisma.collection.findFirst({ where: { OR: [{ image: m.secureUrl }, { bannerImage: m.secureUrl }] } });
        if (collection) usageList.push(`Collection: ${collection.name}`);

        // Content Block usage
        const contentBlock = await prisma.contentBlock.findFirst({ where: { OR: [{ imageUrl: m.secureUrl }, { mobileImageUrl: m.secureUrl }] } });
        if (contentBlock) usageList.push(`Content: ${contentBlock.title || contentBlock.key}`);

        return {
          id: m.id,
          publicId: m.publicId,
          url: m.url,
          secureUrl: m.secureUrl,
          resourceType: m.resourceType,
          format: m.format,
          width: m.width,
          height: m.height,
          bytes: m.bytes,
          originalFilename: m.originalFilename,
          folder: m.folder,
          createdAt: m.createdAt,
          updatedAt: m.updatedAt,
          usages: usageList,
          inUse: usageList.length > 0,
        };
      })
    );

    return {
      media: formatted,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  /**
   * Get single media asset by ID
   */
  async getMediaById(id: string) {
    const media = await prisma.media.findUnique({
      where: { id },
      include: { productImages: { include: { product: true } } },
    });
    if (!media) throw new AppError('Media asset not found', 404);
    return media;
  },

  /**
   * Delete media asset safely from DB and Cloudinary
   */
  async deleteMedia(id: string, adminUser?: { id: string }) {
    const media = await prisma.media.findUnique({ where: { id } });
    if (!media) throw new AppError('Media asset not found', 404);

    // Delete from Cloudinary
    await cloudinaryService.deleteImage(media.publicId);

    // Delete from DB
    await prisma.media.delete({ where: { id } });

    if (adminUser) {
      await auditLogService.log({
        adminId: adminUser.id,
        action: 'MEDIA_DELETED',
        entityType: 'Media',
        entityId: id,
        metadata: { publicId: media.publicId },
      });
    }

    return { success: true, message: 'Media asset deleted successfully' };
  },
};
