import { Request, Response, NextFunction } from 'express';
import { productBackendService } from '../services/productBackendService.js';
import { AppError } from '../utils/errors.js';

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { category, collection, material, minPrice, maxPrice, availability, search, sort, isNew, isBestseller, isFeatured, page, limit } = req.query;

    const result = await productBackendService.getProducts({
      category: category as string,
      collection: collection as string,
      material: material as string,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      availability: availability as string,
      search: search as string,
      sort: sort as string,
      isNew: isNew === 'true',
      isBestseller: isBestseller === 'true',
      isFeatured: isFeatured === 'true',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 50,
    });

    res.json({
      success: true,
      data: result.products,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getProductBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;
    const product = await productBackendService.getProductBySlug(slug);

    if (!product) {
      throw new AppError(`Product not found with slug: ${slug}`, 404);
    }

    res.json({
      success: true,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await productBackendService.getCategories();
    res.json({
      success: true,
      data: categories,
    });
  } catch (err) {
    next(err);
  }
};

export const getCollections = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const collections = await productBackendService.getCollections();
    res.json({
      success: true,
      data: collections,
    });
  } catch (err) {
    next(err);
  }
};
