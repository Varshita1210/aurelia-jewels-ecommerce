import { z } from 'zod';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  slug: z.string().optional(),
  description: z.string().min(1, 'Description is required'),
  shortDescription: z.string().optional(),
  price: z.number().positive('Price must be greater than 0'),
  compareAtPrice: z.number().optional().nullable(),
  sku: z.string().min(1, 'SKU is required'),
  stock: z.number().int().min(0, 'Stock cannot be negative'),
  material: z.string().min(1, 'Material is required'),
  weight: z.string().optional().nullable(),
  dimensions: z.string().optional().nullable(),
  isNew: z.boolean().optional(),
  isBestseller: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isPublished: z.boolean().optional(),
  categoryId: z.string().min(1, 'Category is required'),
  collectionId: z.string().optional().nullable(),
  images: z.array(
    z.object({
      url: z.string(),
      altText: z.string().optional(),
      isPrimary: z.boolean().optional(),
      sortOrder: z.number().optional(),
    })
  ).optional(),
  variants: z.array(
    z.object({
      name: z.string(),
      value: z.string(),
      sku: z.string().optional(),
      price: z.number().optional(),
      stock: z.number().int().min(0).optional(),
    })
  ).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export const inventoryUpdateSchema = z.object({
  adjustment: z.number().optional(),
  newStock: z.number().int().min(0, 'Stock cannot be negative').optional(),
  reason: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, 'Category name is required'),
  slug: z.string().optional(),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});

export const collectionSchema = z.object({
  name: z.string().min(1, 'Collection name is required'),
  slug: z.string().optional(),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  bannerImage: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
});
