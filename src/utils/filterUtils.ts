import { Product } from '../types';

export interface ExtendedFilterState {
  categories: string[];
  materials: string[];
  collections: string[];
  minPrice: number;
  maxPrice: number;
  availability: 'all' | 'inStock' | 'lowStock' | 'outOfStock';
  isNewOnly: boolean;
  isBestsellerOnly: boolean;
  isFeaturedOnly: boolean;
  sortBy: 'featured' | 'newest' | 'bestselling' | 'price-low' | 'price-high' | 'rating';
  searchQuery: string;
}

export const DEFAULT_FILTERS: ExtendedFilterState = {
  categories: [],
  materials: [],
  collections: [],
  minPrice: 0,
  maxPrice: 10000,
  availability: 'all',
  isNewOnly: false,
  isBestsellerOnly: false,
  isFeaturedOnly: false,
  sortBy: 'featured',
  searchQuery: '',
};

/**
 * Parses URL query parameters into an ExtendedFilterState object
 */
export function parseFiltersFromURL(params: URLSearchParams, routeCategorySlug?: string): ExtendedFilterState {
  const categoriesParam = params.get('category');
  const materialsParam = params.get('material');
  const collectionsParam = params.get('collection');
  const minPriceParam = params.get('minPrice');
  const maxPriceParam = params.get('maxPrice');
  const availParam = params.get('availability');
  const sortParam = params.get('sort');
  const searchParam = params.get('q') || params.get('search');
  const newParam = params.get('isNew');
  const bestParam = params.get('isBestseller');
  const featParam = params.get('isFeatured');

  let categories: string[] = [];
  if (routeCategorySlug && routeCategorySlug !== 'all') {
    categories = [routeCategorySlug];
  } else if (categoriesParam && categoriesParam !== 'all') {
    categories = categoriesParam.split(',').filter(Boolean);
  }

  const materials = materialsParam && materialsParam !== 'all' ? materialsParam.split(',').filter(Boolean) : [];
  const collections = collectionsParam && collectionsParam !== 'all' ? collectionsParam.split(',').filter(Boolean) : [];

  return {
    categories,
    materials,
    collections,
    minPrice: minPriceParam ? parseInt(minPriceParam, 10) : 0,
    maxPrice: maxPriceParam ? parseInt(maxPriceParam, 10) : 10000,
    availability: (availParam as any) || 'all',
    isNewOnly: newParam === 'true',
    isBestsellerOnly: bestParam === 'true',
    isFeaturedOnly: featParam === 'true',
    sortBy: (sortParam as any) || 'featured',
    searchQuery: searchParam || '',
  };
}

/**
 * Serializes ExtendedFilterState into URLSearchParams object
 */
export function buildURLFromFilters(filters: ExtendedFilterState): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.categories.length > 0) {
    params.set('category', filters.categories.join(','));
  }
  if (filters.materials.length > 0) {
    params.set('material', filters.materials.join(','));
  }
  if (filters.collections.length > 0) {
    params.set('collection', filters.collections.join(','));
  }
  if (filters.minPrice > 0) {
    params.set('minPrice', filters.minPrice.toString());
  }
  if (filters.maxPrice < 10000) {
    params.set('maxPrice', filters.maxPrice.toString());
  }
  if (filters.availability !== 'all') {
    params.set('availability', filters.availability);
  }
  if (filters.isNewOnly) {
    params.set('isNew', 'true');
  }
  if (filters.isBestsellerOnly) {
    params.set('isBestseller', 'true');
  }
  if (filters.isFeaturedOnly) {
    params.set('isFeatured', 'true');
  }
  if (filters.sortBy !== 'featured') {
    params.set('sort', filters.sortBy);
  }
  if (filters.searchQuery.trim()) {
    params.set('q', filters.searchQuery.trim());
  }

  return params;
}

/**
 * Pure function filtering & sorting product arrays
 */
export function filterAndSortProducts(products: Product[], filters: ExtendedFilterState): Product[] {
  let result = products.filter((p) => p.isPublished);

  // 1. Multi-category filter
  if (filters.categories.length > 0) {
    result = result.filter((p) =>
      filters.categories.some(
        (cat) =>
          p.categoryId === cat ||
          p.categorySlug === cat ||
          p.categoryName.toLowerCase() === cat.toLowerCase()
      )
    );
  }

  // 2. Multi-material filter
  if (filters.materials.length > 0) {
    result = result.filter((p) =>
      filters.materials.some((mat) =>
        p.material.toLowerCase().includes(mat.toLowerCase())
      )
    );
  }

  // 3. Multi-collection filter
  if (filters.collections.length > 0) {
    result = result.filter((p) =>
      filters.collections.some(
        (col) =>
          p.collectionId === col ||
          p.collectionSlug === col ||
          p.collectionName?.toLowerCase() === col.toLowerCase()
      )
    );
  }

  // 4. Availability filter
  if (filters.availability === 'inStock') {
    result = result.filter((p) => p.stock > 0);
  } else if (filters.availability === 'lowStock') {
    result = result.filter((p) => p.stock > 0 && p.stock <= 5);
  } else if (filters.availability === 'outOfStock') {
    result = result.filter((p) => p.stock === 0);
  }

  // 5. Special filters
  if (filters.isNewOnly) {
    result = result.filter((p) => p.isNew);
  }
  if (filters.isBestsellerOnly) {
    result = result.filter((p) => p.isBestseller);
  }
  if (filters.isFeaturedOnly) {
    result = result.filter((p) => p.isFeatured);
  }

  // 6. Price min/max filter
  result = result.filter((p) => p.price >= filters.minPrice && p.price <= filters.maxPrice);

  // 7. Multi-field Search Query filter
  if (filters.searchQuery && filters.searchQuery.trim()) {
    const q = filters.searchQuery.trim().toLowerCase();
    result = result.filter((p) => {
      const matchName = p.name.toLowerCase().includes(q);
      const matchCategory = p.categoryName.toLowerCase().includes(q);
      const matchCollection = p.collectionName?.toLowerCase().includes(q);
      const matchMaterial = p.material.toLowerCase().includes(q);
      const matchSku = p.sku.toLowerCase().includes(q);
      const matchTags = p.tags.some((t) => t.toLowerCase().includes(q));
      return matchName || matchCategory || matchCollection || matchMaterial || matchSku || matchTags;
    });
  }

  // 8. Sorting Logic
  switch (filters.sortBy) {
    case 'price-low':
      result.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      result.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0) || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
    case 'bestselling':
      result.sort((a, b) => (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0) || b.reviewCount - a.reviewCount);
      break;
    case 'rating':
      result.sort((a, b) => b.rating - a.rating);
      break;
    case 'featured':
    default:
      result.sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
      break;
  }

  return result;
}
