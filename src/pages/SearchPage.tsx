import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { productService } from '../services/productService';
import { Product, Category, Collection } from '../types';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ProductGridSkeleton } from '../components/ui/LoadingSkeleton';
import { ActiveFilterChips } from '../components/shop/ActiveFilterChips';
import {
  ExtendedFilterState,
  parseFiltersFromURL,
  buildURLFromFilters,
  filterAndSortProducts
} from '../utils/filterUtils';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || searchParams.get('search') || '';

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Parse filters from URL
  const filters = parseFiltersFromURL(searchParams);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      const [prods, cats, cols] = await Promise.all([
        productService.getProducts(),
        productService.getCategories(),
        productService.getCollections(),
      ]);
      setAllProducts(prods);
      setCategories(cats);
      setCollections(cols);
      setIsLoading(false);
    };
    fetchData();
  }, []);

  // Filter and sort products
  const filteredProducts = filterAndSortProducts(allProducts, {
    ...filters,
    searchQuery: queryParam || filters.searchQuery,
  });

  const handleUpdateFilters = (newFilters: ExtendedFilterState) => {
    const newParams = buildURLFromFilters(newFilters);
    if (queryParam && !newParams.has('q')) {
      newParams.set('q', queryParam);
    }
    setSearchParams(newParams);
  };

  const handleClearAll = () => {
    const params = new URLSearchParams();
    if (queryParam) params.set('q', queryParam);
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-charcoal-500 font-medium">
        <Link to="/" className="hover:text-champagne-600 transition-colors">Home</Link>
        <span>/</span>
        <span className="text-charcoal-900 font-semibold">Search Results</span>
      </div>

      {/* Header Banner */}
      <div className="text-center space-y-3 py-6 border-b border-ivory-300">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Search Aurelia Vault
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900">
          Search Results for "{queryParam || 'All Products'}"
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 max-w-lg mx-auto">
          Discovered <strong className="text-charcoal-900">{filteredProducts.length}</strong> handcrafted fine jewelry pieces.
        </p>
      </div>

      {/* Active Filter Chips */}
      <ActiveFilterChips
        filters={filters}
        onUpdateFilters={handleUpdateFilters}
        onClearAll={handleClearAll}
      />

      {/* Action Bar & Sorting */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-ivory-50 p-4 rounded-sm border border-ivory-200 shadow-xs">
        <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
          Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'}
        </span>

        {/* Sort Select */}
        <div className="flex items-center gap-2">
          <label className="text-xs text-charcoal-500 font-medium flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => handleUpdateFilters({ ...filters, sortBy: e.target.value as any })}
            className="bg-ivory-100 border border-ivory-300 text-charcoal-900 text-xs py-2 px-3 rounded-sm focus:outline-none focus:border-champagne-400 font-semibold"
          >
            <option value="featured">Sort by: Featured</option>
            <option value="newest">Sort by: Newest Arrivals</option>
            <option value="bestselling">Sort by: Best Selling</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Grid or Empty Search State */}
      {isLoading ? (
        <ProductGridSkeleton count={8} />
      ) : filteredProducts.length === 0 ? (
        <EmptyState
          icon={<Search className="w-8 h-8" />}
          title={`No pieces found matching "${queryParam}"`}
          description="We couldn't find anything matching your exact search parameters. Try broadening your keywords or exploring our curated categories."
          actionText="Browse All Jewelry Catalog"
          onAction={() => handleClearAll()}
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};
