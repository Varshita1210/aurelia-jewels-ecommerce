import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_COLLECTIONS, MOCK_REVIEWS, MOCK_COUPONS } from '../src/data/mockData.js';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting Aurelia Jewels PostgreSQL database seeding...');

  // 1. Clean existing tables safely
  await prisma.review.deleteMany();
  await prisma.couponUsage.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.address.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();

  // 2. Hash demo passwords
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);
  const customerPasswordHash = await bcrypt.hash('Customer@123', 10);

  // 3. Create Admin User
  const adminUser = await prisma.user.create({
    data: {
      id: 'usr-admin-1',
      firstName: 'Aurelia',
      lastName: 'Admin',
      email: 'admin@aurelia.com',
      phone: '+1 (555) 987-6543',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300',
    },
  });

  // 4. Create Customer User & Address
  const customerUser = await prisma.user.create({
    data: {
      id: 'usr-customer-1',
      firstName: 'Eleanor',
      lastName: 'Vance',
      email: 'customer@aurelia.com',
      phone: '+1 (555) 234-5678',
      passwordHash: customerPasswordHash,
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=300',
      addresses: {
        create: [
          {
            id: 'addr-1',
            fullName: 'Eleanor Vance',
            phone: '+1 (555) 234-5678',
            addressLine1: '742 Fifth Avenue, Apt 12B',
            city: 'New York',
            state: 'NY',
            postalCode: '10019',
            country: 'United States',
            isDefault: true,
          },
        ],
      },
    },
  });

  console.log(`👤 Created users: Admin (${adminUser.email}), Customer (${customerUser.email})`);

  // 5. Seed Categories
  for (const cat of MOCK_CATEGORIES) {
    await prisma.category.create({
      data: {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        image: cat.image,
        isActive: cat.isPublished,
      },
    });
  }
  console.log(`🏷️ Seeded ${MOCK_CATEGORIES.length} Categories`);

  // 6. Seed Collections
  for (const col of MOCK_COLLECTIONS) {
    await prisma.collection.create({
      data: {
        id: col.id,
        name: col.name,
        slug: col.slug,
        description: col.description,
        image: col.image,
        bannerImage: col.bannerImage,
        isActive: col.isPublished,
      },
    });
  }
  console.log(`💎 Seeded ${MOCK_COLLECTIONS.length} Collections`);

  // 7. Seed Products with Images & Variants
  for (const prod of MOCK_PRODUCTS) {
    const createdProduct = await prisma.product.create({
      data: {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        description: prod.description,
        shortDescription: prod.shortDescription,
        price: prod.price,
        compareAtPrice: prod.compareAtPrice,
        sku: prod.sku,
        stock: prod.stock,
        material: prod.material,
        weight: prod.weight,
        dimensions: prod.dimensions,
        rating: prod.rating,
        reviewCount: prod.reviewCount,
        isNew: prod.isNew || false,
        isBestseller: prod.isBestseller || false,
        isFeatured: prod.isFeatured || false,
        isPublished: prod.isPublished,
        categoryId: prod.categoryId,
        collectionId: prod.collectionId,
        images: {
          create: prod.images.map((img, idx) => ({
            id: img.id || `img-${prod.id}-${idx}`,
            url: img.url,
            altText: img.alt,
            isPrimary: img.isPrimary || idx === 0,
            sortOrder: idx,
          })),
        },
        variants: prod.sizes
          ? {
              create: prod.sizes.map((sz) => ({
                name: 'Size',
                value: sz,
                sku: `${prod.sku}-${sz.replace(/\s+/g, '')}`,
                stock: prod.stock,
              })),
            }
          : undefined,
      },
    });
  }
  console.log(`✨ Seeded ${MOCK_PRODUCTS.length} Products with images & variants`);

  // 8. Seed Coupons
  for (const cpn of MOCK_COUPONS) {
    await prisma.coupon.create({
      data: {
        id: cpn.id,
        code: cpn.code,
        discountType: cpn.type,
        discountValue: cpn.value,
        minimumOrderValue: cpn.minOrderValue,
        maximumDiscount: cpn.maxDiscount,
        usedCount: cpn.usageCount,
        isActive: cpn.isActive,
      },
    });
  }
  console.log(`🎟️ Seeded ${MOCK_COUPONS.length} Coupons`);

  // 9. Seed Sample Reviews
  for (const rev of MOCK_REVIEWS) {
    await prisma.review.create({
      data: {
        id: rev.id,
        userId: customerUser.id,
        productId: rev.productId,
        rating: rev.rating,
        title: rev.title,
        comment: rev.comment,
        status: 'APPROVED',
      },
    });
  }
  console.log(`⭐ Seeded ${MOCK_REVIEWS.length} Reviews`);

  console.log('✅ Aurelia Jewels database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
