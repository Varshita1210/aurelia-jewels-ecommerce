import { prisma } from '../lib/prisma.js';
import { AppError } from '../utils/errors.js';

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const adminBackendService = {
  /**
   * Get Dashboard Statistics, revenue analytics, recent orders, and top products
   */
  async getDashboardStats(timeframe: '7d' | '30d' | '3m' | 'year' = '30d') {
    const now = new Date();
    let startDate = new Date();

    if (timeframe === '7d') startDate.setDate(now.getDate() - 7);
    else if (timeframe === '30d') startDate.setDate(now.getDate() - 30);
    else if (timeframe === '3m') startDate.setMonth(now.getMonth() - 3);
    else if (timeframe === 'year') startDate.setFullYear(now.getFullYear() - 1);

    const [
      totalOrdersCount,
      totalCustomersCount,
      totalProductsCount,
      revenueAggregate,
      pendingOrdersCount,
      lowStockProductsCount,
      recentOrders,
      lowStockItems,
      allOrdersInTimeframe,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count(),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { paymentStatus: { in: ['PAID', 'AUTHORIZED'] } },
      }),
      prisma.order.count({ where: { orderStatus: 'Pending' } }),
      prisma.product.count({ where: { stock: { lte: 5 } } }),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { firstName: true, lastName: true, email: true } } },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 } },
        take: 8,
        select: {
          id: true,
          name: true,
          sku: true,
          stock: true,
          price: true,
        },
      }),
      prisma.order.findMany({
        where: { createdAt: { gte: startDate } },
        select: {
          createdAt: true,
          total: true,
          orderStatus: true,
          paymentStatus: true,
        },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    const totalRevenue = revenueAggregate._sum.total || 0;
    const averageOrderValue = totalOrdersCount > 0 ? totalRevenue / totalOrdersCount : 0;

    // Group sales data points for revenue chart
    const chartMap = new Map<string, { label: string; revenue: number; orders: number }>();
    allOrdersInTimeframe.forEach((ord) => {
      const dateKey = ord.createdAt.toISOString().split('T')[0];
      const existing = chartMap.get(dateKey) || { label: dateKey, revenue: 0, orders: 0 };
      existing.revenue += ord.total;
      existing.orders += 1;
      chartMap.set(dateKey, existing);
    });

    const chartData = Array.from(chartMap.values());

    // Top selling products by order items
    const topOrderItems = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    });

    const productIds = topOrderItems.map((item) => item.productId);
    const productsInfo = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, sku: true, price: true, images: { take: 1 } },
    });

    const topProducts = topOrderItems.map((item) => {
      const prod = productsInfo.find((p) => p.id === item.productId);
      return {
        id: item.productId,
        name: prod?.name || 'Unknown Product',
        sku: prod?.sku || 'N/A',
        price: prod?.price || 0,
        image: prod?.images[0]?.url || '',
        unitsSold: item._sum.quantity || 0,
        revenue: item._sum.totalPrice || 0,
      };
    });

    return {
      metrics: {
        totalRevenue,
        totalOrders: totalOrdersCount,
        totalCustomers: totalCustomersCount,
        totalProducts: totalProductsCount,
        averageOrderValue,
        pendingOrders: pendingOrdersCount,
        lowStockProducts: lowStockProductsCount,
      },
      chartData,
      recentOrders: recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.user ? `${o.user.firstName} ${o.user.lastName}` : `${o.firstName} ${o.lastName}`,
        customerEmail: o.user?.email || o.guestEmail,
        createdAt: o.createdAt,
        total: o.total,
        paymentStatus: o.paymentStatus,
        orderStatus: o.orderStatus,
      })),
      lowStockItems,
      topProducts,
    };
  },

  /**
   * Get Admin Products with search, filtering, and pagination
   */
  async getAdminProducts(params: {
    search?: string;
    category?: string;
    collection?: string;
    status?: 'all' | 'published' | 'draft' | 'archived';
    stockStatus?: 'all' | 'inStock' | 'lowStock' | 'outOfStock';
    isFeatured?: boolean;
    isBestseller?: boolean;
    page?: number;
    limit?: number;
    sort?: string;
  }) {
    const where: any = {};

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } },
      ];
    }

    if (params.category && params.category !== 'all') {
      where.OR = [
        { categoryId: params.category },
        { category: { slug: params.category } },
      ];
    }

    if (params.collection && params.collection !== 'all') {
      where.OR = [
        { collectionId: params.collection },
        { collection: { slug: params.collection } },
      ];
    }

    if (params.status === 'published') where.isPublished = true;
    else if (params.status === 'draft') where.isPublished = false;

    if (params.stockStatus === 'inStock') where.stock = { gt: 0 };
    else if (params.stockStatus === 'lowStock') where.stock = { gt: 0, lte: 5 };
    else if (params.stockStatus === 'outOfStock') where.stock = 0;

    if (params.isFeatured) where.isFeatured = true;
    if (params.isBestseller) where.isBestseller = true;

    let orderBy: any = { createdAt: 'desc' };
    if (params.sort === 'price-low') orderBy = { price: 'asc' };
    else if (params.sort === 'price-high') orderBy = { price: 'desc' };
    else if (params.sort === 'stock-low') orderBy = { stock: 'asc' };
    else if (params.sort === 'name-asc') orderBy = { name: 'asc' };

    const page = params.page || 1;
    const limit = params.limit || 20;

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
        sortOrder: img.sortOrder,
      })),
      sizes: p.variants.filter((v) => v.name === 'Size').map((v) => v.value),
    }));

    return { products: formatted, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  /**
   * Get single product detail by ID for editor
   */
  async getProductById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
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
        sortOrder: img.sortOrder,
      })),
      sizes: product.variants.filter((v) => v.name === 'Size').map((v) => v.value),
    };
  },

  /**
   * Create Product with images and variants
   */
  async createProduct(data: any) {
    // Unique check on SKU
    const existingSku = await prisma.product.findUnique({ where: { sku: data.sku } });
    if (existingSku) {
      throw new AppError(`A product with SKU "${data.sku}" already exists.`, 400);
    }

    // Slug generator
    let slug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existingSlug = await prisma.product.findUnique({ where: { slug } });
    if (existingSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const created = await prisma.product.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        shortDescription: data.shortDescription || null,
        price: data.price,
        compareAtPrice: data.compareAtPrice || null,
        sku: data.sku,
        stock: data.stock,
        material: data.material,
        weight: data.weight || null,
        dimensions: data.dimensions || null,
        isNew: data.isNew ?? false,
        isBestseller: data.isBestseller ?? false,
        isFeatured: data.isFeatured ?? false,
        isPublished: data.isPublished ?? true,
        categoryId: data.categoryId,
        collectionId: data.collectionId || null,
        images: data.images && data.images.length > 0
          ? {
              create: data.images.map((img: any, idx: number) => ({
                url: img.url,
                altText: img.altText || data.name,
                isPrimary: img.isPrimary ?? (idx === 0),
                sortOrder: img.sortOrder ?? idx,
              })),
            }
          : undefined,
        variants: data.variants && data.variants.length > 0
          ? {
              create: data.variants.map((v: any) => ({
                name: v.name,
                value: v.value,
                sku: v.sku || `${data.sku}-${v.value}`,
                price: v.price || data.price,
                stock: v.stock !== undefined ? v.stock : data.stock,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        collection: true,
        images: true,
        variants: true,
      },
    });

    return created;
  },

  /**
   * Update existing product
   */
  async updateProduct(id: string, data: any) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new AppError('Product not found.', 404);
    }

    if (data.sku && data.sku !== existing.sku) {
      const existingSku = await prisma.product.findUnique({ where: { sku: data.sku } });
      if (existingSku) {
        throw new AppError(`A product with SKU "${data.sku}" already exists.`, 400);
      }
    }

    let slug = existing.slug;
    if (data.slug && data.slug !== existing.slug) {
      slug = slugify(data.slug);
      const existingSlug = await prisma.product.findUnique({ where: { slug } });
      if (existingSlug && existingSlug.id !== id) {
        slug = `${slug}-${Date.now().toString().slice(-4)}`;
      }
    }

    // Update base product
    const updated = await prisma.$transaction(async (tx) => {
      // Manage images if provided
      if (data.images && Array.isArray(data.images)) {
        await tx.productImage.deleteMany({ where: { productId: id } });
        await tx.productImage.createMany({
          data: data.images.map((img: any, idx: number) => ({
            productId: id,
            url: img.url,
            altText: img.altText || data.name || existing.name,
            isPrimary: img.isPrimary ?? (idx === 0),
            sortOrder: img.sortOrder ?? idx,
          })),
        });
      }

      // Manage variants if provided
      if (data.variants && Array.isArray(data.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        await tx.productVariant.createMany({
          data: data.variants.map((v: any) => ({
            productId: id,
            name: v.name,
            value: v.value,
            sku: v.sku || `${data.sku || existing.sku}-${v.value}`,
            price: v.price || data.price || existing.price,
            stock: v.stock !== undefined ? v.stock : (data.stock || existing.stock),
          })),
        });
      }

      return tx.product.update({
        where: { id },
        data: {
          name: data.name ?? existing.name,
          slug,
          description: data.description ?? existing.description,
          shortDescription: data.shortDescription !== undefined ? data.shortDescription : existing.shortDescription,
          price: data.price ?? existing.price,
          compareAtPrice: data.compareAtPrice !== undefined ? data.compareAtPrice : existing.compareAtPrice,
          sku: data.sku ?? existing.sku,
          stock: data.stock ?? existing.stock,
          material: data.material ?? existing.material,
          weight: data.weight !== undefined ? data.weight : existing.weight,
          dimensions: data.dimensions !== undefined ? data.dimensions : existing.dimensions,
          isNew: data.isNew ?? existing.isNew,
          isBestseller: data.isBestseller ?? existing.isBestseller,
          isFeatured: data.isFeatured ?? existing.isFeatured,
          isPublished: data.isPublished ?? existing.isPublished,
          categoryId: data.categoryId ?? existing.categoryId,
          collectionId: data.collectionId !== undefined ? data.collectionId : existing.collectionId,
        },
        include: {
          category: true,
          collection: true,
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      });
    });

    return updated;
  },

  /**
   * Quick status toggle (isPublished, isFeatured, isBestseller)
   */
  async toggleProductStatus(id: string, updates: { isPublished?: boolean; isFeatured?: boolean; isBestseller?: boolean }) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) throw new AppError('Product not found', 404);

    return prisma.product.update({
      where: { id },
      data: updates,
    });
  },

  /**
   * Duplicate product into a new draft item
   */
  async duplicateProduct(id: string) {
    const original = await prisma.product.findUnique({
      where: { id },
      include: { images: true, variants: true },
    });

    if (!original) throw new AppError('Original product not found', 404);

    const suffix = Date.now().toString().slice(-4);
    const newName = `${original.name} — Copy`;
    const newSku = `${original.sku}-COPY-${suffix}`;
    const newSlug = `${original.slug}-copy-${suffix}`;

    const copy = await prisma.product.create({
      data: {
        name: newName,
        slug: newSlug,
        description: original.description,
        shortDescription: original.shortDescription,
        price: original.price,
        compareAtPrice: original.compareAtPrice,
        sku: newSku,
        stock: original.stock,
        material: original.material,
        weight: original.weight,
        dimensions: original.dimensions,
        isNew: false,
        isBestseller: false,
        isFeatured: false,
        isPublished: false, // Created as Draft!
        categoryId: original.categoryId,
        collectionId: original.collectionId,
        images: {
          create: original.images.map((img) => ({
            url: img.url,
            altText: img.altText,
            isPrimary: img.isPrimary,
            sortOrder: img.sortOrder,
          })),
        },
        variants: {
          create: original.variants.map((v) => ({
            name: v.name,
            value: v.value,
            sku: `${v.sku || newSku}-COPY`,
            price: v.price,
            stock: v.stock,
          })),
        },
      },
      include: {
        category: true,
        collection: true,
        images: true,
        variants: true,
      },
    });

    return copy;
  },

  /**
   * Delete or archive product safely
   */
  async deleteProduct(id: string) {
    const existing = await prisma.product.findUnique({
      where: { id },
      include: { orderItems: { take: 1 } },
    });

    if (!existing) throw new AppError('Product not found', 404);

    if (existing.orderItems && existing.orderItems.length > 0) {
      // Soft unpublish / archive to preserve historical orders
      await prisma.product.update({
        where: { id },
        data: { isPublished: false },
      });
      return { status: 'archived', message: 'Product is linked to existing orders. It has been archived and unpublished.' };
    }

    // Hard delete if clean
    await prisma.product.delete({ where: { id } });
    return { status: 'deleted', message: 'Product deleted successfully.' };
  },

  /**
   * Categories CRUD
   */
  async getCategories() {
    return prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  },

  async createCategory(data: any) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existing = await prisma.category.findUnique({ where: { slug } });
    if (existing) throw new AppError(`Category slug "${slug}" already exists.`, 400);

    return prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        image: data.image || null,
        isActive: data.isActive ?? true,
      },
    });
  },

  async updateCategory(id: string, data: any) {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw new AppError('Category not found', 404);

    let slug = existing.slug;
    if (data.slug && data.slug !== existing.slug) {
      slug = slugify(data.slug);
      const duplicate = await prisma.category.findUnique({ where: { slug } });
      if (duplicate && duplicate.id !== id) {
        throw new AppError(`Category slug "${slug}" already exists.`, 400);
      }
    }

    return prisma.category.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        slug,
        description: data.description !== undefined ? data.description : existing.description,
        image: data.image !== undefined ? data.image : existing.image,
        isActive: data.isActive ?? existing.isActive,
      },
    });
  },

  async deleteCategory(id: string) {
    const count = await prisma.product.count({ where: { categoryId: id } });
    if (count > 0) {
      throw new AppError(`Cannot delete category: ${count} products are currently assigned to it. Reassign or delete products first.`, 400);
    }
    await prisma.category.delete({ where: { id } });
    return { success: true };
  },

  /**
   * Collections CRUD
   */
  async getCollections() {
    return prisma.collection.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { products: true } } },
    });
  },

  async createCollection(data: any) {
    const slug = data.slug ? slugify(data.slug) : slugify(data.name);
    const existing = await prisma.collection.findUnique({ where: { slug } });
    if (existing) throw new AppError(`Collection slug "${slug}" already exists.`, 400);

    return prisma.collection.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        image: data.image || null,
        bannerImage: data.bannerImage || null,
        isActive: data.isActive ?? true,
      },
    });
  },

  async updateCollection(id: string, data: any) {
    const existing = await prisma.collection.findUnique({ where: { id } });
    if (!existing) throw new AppError('Collection not found', 404);

    let slug = existing.slug;
    if (data.slug && data.slug !== existing.slug) {
      slug = slugify(data.slug);
      const duplicate = await prisma.collection.findUnique({ where: { slug } });
      if (duplicate && duplicate.id !== id) {
        throw new AppError(`Collection slug "${slug}" already exists.`, 400);
      }
    }

    return prisma.collection.update({
      where: { id },
      data: {
        name: data.name ?? existing.name,
        slug,
        description: data.description !== undefined ? data.description : existing.description,
        image: data.image !== undefined ? data.image : existing.image,
        bannerImage: data.bannerImage !== undefined ? data.bannerImage : existing.bannerImage,
        isActive: data.isActive ?? existing.isActive,
      },
    });
  },

  async deleteCollection(id: string) {
    await prisma.product.updateMany({
      where: { collectionId: id },
      data: { collectionId: null },
    });
    await prisma.collection.delete({ where: { id } });
    return { success: true };
  },

  /**
   * Inventory Overview & Stock Updates
   */
  async getInventory(search?: string) {
    const where: any = {};
    if (search && search.trim()) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { sku: { contains: q, mode: 'insensitive' } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      select: {
        id: true,
        name: true,
        sku: true,
        stock: true,
        price: true,
        isPublished: true,
        category: { select: { name: true } },
        images: { take: 1, select: { url: true } },
      },
      orderBy: { stock: 'asc' },
    });

    return products.map((p) => {
      let status: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
      if (p.stock === 0) status = 'Out of Stock';
      else if (p.stock <= 5) status = 'Low Stock';

      return {
        id: p.id,
        name: p.name,
        sku: p.sku,
        stock: p.stock,
        price: p.price,
        isPublished: p.isPublished,
        categoryName: p.category.name,
        image: p.images[0]?.url || '',
        lowStockThreshold: 5,
        status,
      };
    });
  },

  async updateInventoryStock(productId: string, data: { adjustment?: number; newStock?: number; reason?: string }) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new AppError('Product not found', 404);

    let resultingStock = product.stock;
    if (data.newStock !== undefined) {
      resultingStock = data.newStock;
    } else if (data.adjustment !== undefined) {
      resultingStock = product.stock + data.adjustment;
    }

    if (resultingStock < 0) {
      throw new AppError(`Invalid inventory action: Current stock is ${product.stock}, resulting stock cannot be negative (${resultingStock}).`, 400);
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: { stock: resultingStock },
    });

    return {
      id: updated.id,
      name: updated.name,
      previousStock: product.stock,
      newStock: updated.stock,
      reason: data.reason || 'Manual Adjustment',
    };
  },
};
