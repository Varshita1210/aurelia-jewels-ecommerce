import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { adminBackendService } from '../services/adminBackendService.js';
import {
  createProductSchema,
  updateProductSchema,
  inventoryUpdateSchema,
  categorySchema,
  collectionSchema,
} from '../validators/adminValidators.js';

export const getDashboardStats = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const timeframe = (req.query.timeframe as any) || '30d';
    const data = await adminBackendService.getDashboardStats(timeframe);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const getAdminProducts = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { search, category, collection, status, stockStatus, isFeatured, isBestseller, page, limit, sort } = req.query;

    const result = await adminBackendService.getAdminProducts({
      search: search as string,
      category: category as string,
      collection: collection as string,
      status: status as any,
      stockStatus: stockStatus as any,
      isFeatured: isFeatured === 'true',
      isBestseller: isBestseller === 'true',
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 20,
      sort: sort as string,
    });

    res.json({
      success: true,
      data: result.products,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getAdminProductById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const product = await adminBackendService.getProductById(id);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    res.json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = createProductSchema.parse(req.body);
    const created = await adminBackendService.createProduct(validated);
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: created,
    });
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const validated = updateProductSchema.parse(req.body);
    const updated = await adminBackendService.updateProduct(id, validated);
    res.json({
      success: true,
      message: 'Product updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const toggleProductStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { isPublished, isFeatured, isBestseller } = req.body;
    const updated = await adminBackendService.toggleProductStatus(id, { isPublished, isFeatured, isBestseller });
    res.json({
      success: true,
      message: 'Product status updated',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const duplicateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const copy = await adminBackendService.duplicateProduct(id);
    res.status(201).json({
      success: true,
      message: 'Product duplicated successfully into Draft status',
      data: copy,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await adminBackendService.deleteProduct(id);
    res.json({
      success: true,
      message: result.message,
      status: result.status,
    });
  } catch (err) {
    next(err);
  }
};

export const getCategories = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const categories = await adminBackendService.getCategories();
    res.json({ success: true, data: categories });
  } catch (err) {
    next(err);
  }
};

export const createCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = categorySchema.parse(req.body);
    const category = await adminBackendService.createCategory(validated);
    res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (err) {
    next(err);
  }
};

export const updateCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const validated = categorySchema.partial().parse(req.body);
    const category = await adminBackendService.updateCategory(id, validated);
    res.json({ success: true, message: 'Category updated successfully', data: category });
  } catch (err) {
    next(err);
  }
};

export const deleteCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await adminBackendService.deleteCategory(id);
    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const getCollections = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const collections = await adminBackendService.getCollections();
    res.json({ success: true, data: collections });
  } catch (err) {
    next(err);
  }
};

export const createCollection = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const validated = collectionSchema.parse(req.body);
    const collection = await adminBackendService.createCollection(validated);
    res.status(201).json({ success: true, message: 'Collection created successfully', data: collection });
  } catch (err) {
    next(err);
  }
};

export const updateCollection = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const validated = collectionSchema.partial().parse(req.body);
    const collection = await adminBackendService.updateCollection(id, validated);
    res.json({ success: true, message: 'Collection updated successfully', data: collection });
  } catch (err) {
    next(err);
  }
};

export const deleteCollection = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await adminBackendService.deleteCollection(id);
    res.json({ success: true, message: 'Collection deleted successfully' });
  } catch (err) {
    next(err);
  }
};

export const getInventory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const search = req.query.search as string;
    const inventory = await adminBackendService.getInventory(search);
    res.json({ success: true, data: inventory });
  } catch (err) {
    next(err);
  }
};

export const updateInventory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { productId } = req.params;
    const validated = inventoryUpdateSchema.parse(req.body);
    const result = await adminBackendService.updateInventoryStock(productId, validated);
    res.json({
      success: true,
      message: `Stock updated for ${result.name}. (${result.previousStock} -> ${result.newStock})`,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
