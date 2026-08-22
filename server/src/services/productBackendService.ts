import { prisma } from '../lib/prisma.js';

export const productBackendService = {
  async getProducts(params: {
    category?: string;
    collection?: string;
    material?: string;
    minPrice?: number;
    maxPrice?: number;
    availability?: string;
    search?: string;
    sort?: string;
    isNew?: boolean;
    isBestseller?: boolean;
    isFeatured?: boolean;
    page?: number;
    limit?: number;
  }) {
    const where: any = { isPublished: true };

    if (params.category && params.category !== 'all') {
      const catSlugs = params.category.split(',');
      where.category = { slug: { in: catSlugs } };
    }

    if (params.collection && params.collection !== 'all') {
      const colSlugs = params.collection.split(',');
      where.collection = { slug: { in: colSlugs } };
    }

    if (params.material && params.material !== 'all') {
      const mats = params.material.split(',');
      where.material = { in: mats };
    }

    if (params.minPrice !== undefined || params.maxPrice !== undefined) {
      where.price = {
        gte: params.minPrice || 0,
        lte: params.maxPrice || 100000,
      };
    }

    if (params.availability === 'inStock') {
      where.stock = { gt: 0 };
    } else if (params.availability === 'lowStock') {
      where.stock = { gt: 0, lte: 5 };
    } else if (params.availability === 'outOfStock') {
      where.stock = 0;
    }

    if (params.isNew) where.isNew = true;
    if (params.isBestseller) where.isBestseller = true;
    if (params.isFeatured) where.isFeatured = true;

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { material: { contains: q, mode: 'insensitive' } },
      ];
    }

    let orderBy: any = { isFeatured: 'desc' };
    if (params.sort === 'price-low') orderBy = { price: 'asc' };
    else if (params.sort === 'price-high') orderBy = { price: 'desc' };
    else if (params.sort === 'newest') orderBy = { createdAt: 'desc' };
    else if (params.sort === 'bestselling') orderBy = { isBestseller: 'desc' };
    else if (params.sort === 'rating') orderBy = { rating: 'desc' };

    const page = params.page || 1;
    const limit = params.limit || 50;

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          collection: true,
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Format for frontend interface compatibility
    const formatted = products.map((p) => ({
      ...p,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      collectionName: p.collection?.name,
      collectionSlug: p.collection?.slug,
      images: p.images.map((img) => ({
        id: img.id,
        url: img.url,
        alt: img.altText || p.name,
        isPrimary: img.isPrimary,
      })),
      sizes: p.variants.filter((v) => v.name === 'Size').map((v) => v.value),
      tags: [p.material, p.category.name.toLowerCase()],
    }));

    return { products: formatted, total, page, limit };
  },

  async getProductBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        reviews: { where: { status: 'APPROVED' }, include: { user: true } },
      },
    });

    if (!product) return null;

    return {
      ...product,
      categoryName: product.category.name,
      categorySlug: product.category.slug,
      collectionName: product.collection?.name,
      collectionSlug: product.collection?.slug,
      images: product.images.map((img) => ({
        id: img.id,
        url: img.url,
        alt: img.altText || product.name,
        isPrimary: img.isPrimary,
      })),
      sizes: product.variants.filter((v) => v.name === 'Size').map((v) => v.value),
      tags: [product.material, product.category.name.toLowerCase()],
    };
  },

  async getCategories() {
    return prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  },

  async getCollections() {
    return prisma.collection.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
    });
  },
};
