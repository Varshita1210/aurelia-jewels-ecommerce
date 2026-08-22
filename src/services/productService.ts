import { Product, Category, Collection, ProductFilterState } from '../types';
import { MOCK_PRODUCTS, MOCK_CATEGORIES, MOCK_COLLECTIONS } from '../data/mockData';
import { ApiClient } from './apiClient';

/**
 * Product Service API Abstraction
 * 
 * Attempts fetching from Express REST API server (/api/v1/products).
 * Falls back seamlessly to local mock catalog if backend API server is offline.
 */
export const productService = {
  async getProducts(filters?: Partial<ProductFilterState>): Promise<Product[]> {
    // 1. Try REST API endpoint
    const apiResult = await ApiClient.get<Product[]>('/products', filters);
    if (apiResult && Array.isArray(apiResult)) {
      return apiResult;
    }

    // 2. Local Fallback
    await new Promise((resolve) => setTimeout(resolve, 150));
    let result = MOCK_PRODUCTS.filter((p) => p.isPublished);

    if (!filters) return result;

    if (filters.category && filters.category !== 'all') {
      result = result.filter(
        (p) =>
          p.categorySlug === filters.category ||
          p.categoryId === filters.category ||
          p.categoryName.toLowerCase() === filters.category?.toLowerCase()
      );
    }

    if (filters.collection && filters.collection !== 'all') {
      result = result.filter(
        (p) =>
          p.collectionSlug === filters.collection ||
          p.collectionId === filters.collection ||
          p.collectionName?.toLowerCase() === filters.collection?.toLowerCase()
      );
    }

    if (filters.material && filters.material !== 'all') {
      result = result.filter((p) =>
        p.material.toLowerCase().includes((filters.material || '').toLowerCase())
      );
    }

    if (filters.searchQuery && filters.searchQuery.trim()) {
      const q = filters.searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
      );
    }

    if (filters.sortBy) {
      if (filters.sortBy === 'price-low') result.sort((a, b) => a.price - b.price);
      else if (filters.sortBy === 'price-high') result.sort((a, b) => b.price - a.price);
      else if (filters.sortBy === 'newest') result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      else if (filters.sortBy === 'bestselling') result.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0));
      else if (filters.sortBy === 'rating') result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    // 1. Try REST API endpoint
    const apiProduct = await ApiClient.get<Product>(`/products/${slug}`);
    if (apiProduct) return apiProduct;

    // 2. Local Fallback
    await new Promise((resolve) => setTimeout(resolve, 150));
    return MOCK_PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
  },

  async getCategories(): Promise<Category[]> {
    const apiCats = await ApiClient.get<Category[]>('/categories');
    if (apiCats && Array.isArray(apiCats)) return apiCats;

    await new Promise((resolve) => setTimeout(resolve, 100));
    return MOCK_CATEGORIES.filter((c) => c.isPublished);
  },

  async getCollections(): Promise<Collection[]> {
    const apiCols = await ApiClient.get<Collection[]>('/collections');
    if (apiCols && Array.isArray(apiCols)) return apiCols;

    await new Promise((resolve) => setTimeout(resolve, 100));
    return MOCK_COLLECTIONS.filter((c) => c.isPublished);
  },

  async getRelatedProducts(productId: string, categoryId: string): Promise<Product[]> {
    const all = await this.getProducts();
    return all.filter((p) => p.id !== productId && p.categoryId === categoryId).slice(0, 4);
  },

  async getProductsByIds(ids: string[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    const all = await this.getProducts();
    return all.filter((p) => ids.includes(p.id));
  },
};
