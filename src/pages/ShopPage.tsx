import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, Search, Check, ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';
import { ProductCard } from '../components/product/ProductCard';
import { EmptyState } from '../components/ui/EmptyState';
import { ProductGridSkeleton } from '../components/ui/LoadingSkeleton';
import { Drawer } from '../components/ui/Drawer';
import { ActiveFilterChips } from '../components/shop/ActiveFilterChips';
import { productService } from '../services/productService';
import { Product, Category, Collection } from '../types';
import { formatINR } from '../utils/formatters';
import {
  ExtendedFilterState,
  parseFiltersFromURL,
  buildURLFromFilters,
  filterAndSortProducts,
  DEFAULT_FILTERS
} from '../utils/filterUtils';

export const ShopPage: React.FC = () => {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);

  // Accordions for Desktop Filter Sidebar
  const [openGroups, setOpenGroups] = useState({
    categories: true,
    materials: true,
    collections: false,
    price: true,
    availability: false,
    special: false,
  });

  // Parse filters directly from URL searchParams
  const filters = parseFiltersFromURL(searchParams, categorySlug);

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

  const filteredProducts = filterAndSortProducts(allProducts, filters);

  const updateFilters = (newFilters: ExtendedFilterState) => {
    const params = buildURLFromFilters(newFilters);
    setSearchParams(params);
  };

  const handleClearAll = () => {
    setSearchParams(new URLSearchParams());
  };

  const materials = [
    '18K Gold',
    '14K Gold',
    'Rose Gold',
    'Sterling Silver',
    'Freshwater Pearl',
    'Diamond',
  ];

  const priceRanges: { label: string; range: [number, number] }[] = [
    { label: 'All Prices', range: [0, 10000] },
    { label: 'Under ₹25,000 ($300)', range: [0, 300] },
    { label: '₹25,000 – ₹50,000 ($300–$600)', range: [300, 600] },
    { label: '₹50,000 – ₹1 Lakh ($600–$1,200)', range: [600, 1200] },
    { label: 'Above ₹1 Lakh ($1,200+)', range: [1200, 10000] },
  ];

  const toggleCategory = (catSlug: string) => {
    const exists = filters.categories.includes(catSlug);
    const newCats = exists
      ? filters.categories.filter((c) => c !== catSlug)
      : [...filters.categories, catSlug];
    updateFilters({ ...filters, categories: newCats });
  };

  const toggleMaterial = (mat: string) => {
    const exists = filters.materials.includes(mat);
    const newMats = exists
      ? filters.materials.filter((m) => m !== mat)
      : [...filters.materials, mat];
    updateFilters({ ...filters, materials: newMats });
  };

  const toggleCollection = (colSlug: string) => {
    const exists = filters.collections.includes(colSlug);
    const newCols = exists
      ? filters.collections.filter((c) => c !== colSlug)
      : [...filters.collections, colSlug];
    updateFilters({ ...filters, collections: newCols });
  };

  const toggleGroup = (group: keyof typeof openGroups) => {
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
  };

  const activeCategoryObj = categories.find(
    (c) => filters.categories.includes(c.slug) || c.slug === categorySlug
  );

  const FilterPanelContent = (
    <div className="space-y-6 text-xs text-charcoal-800">
      {/* 1. Category Filter Accordion */}
      <div className="border-b border-ivory-300 pb-4">
        <button
          onClick={() => toggleGroup('categories')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-widest text-charcoal-900 text-[11px] py-1"
        >
          <span>Categories ({filters.categories.length})</span>
          {openGroups.categories ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.categories && (
          <div className="space-y-1.5 mt-3 animate-fade-in">
            {categories.map((cat) => {
              const isChecked = filters.categories.includes(cat.slug);
              return (
                <label
                  key={cat.id}
                  className="flex items-center gap-2 cursor-pointer hover:text-champagne-700 py-1 text-xs select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCategory(cat.slug)}
                    className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 w-3.5 h-3.5"
                  />
                  <span className={isChecked ? 'font-semibold text-charcoal-900' : 'text-charcoal-700'}>
                    {cat.name}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. Material Filter Accordion */}
      <div className="border-b border-ivory-300 pb-4">
        <button
          onClick={() => toggleGroup('materials')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-widest text-charcoal-900 text-[11px] py-1"
        >
          <span>Precious Materials ({filters.materials.length})</span>
          {openGroups.materials ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.materials && (
          <div className="space-y-1.5 mt-3 animate-fade-in">
            {materials.map((mat) => {
              const isChecked = filters.materials.includes(mat);
              return (
                <label
                  key={mat}
                  className="flex items-center gap-2 cursor-pointer hover:text-champagne-700 py-1 text-xs select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleMaterial(mat)}
                    className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 w-3.5 h-3.5"
                  />
                  <span className={isChecked ? 'font-semibold text-charcoal-900' : 'text-charcoal-700'}>
                    {mat}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Collection Filter Accordion */}
      <div className="border-b border-ivory-300 pb-4">
        <button
          onClick={() => toggleGroup('collections')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-widest text-charcoal-900 text-[11px] py-1"
        >
          <span>Curated Collections</span>
          {openGroups.collections ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.collections && (
          <div className="space-y-1.5 mt-3 animate-fade-in">
            {collections.map((col) => {
              const isChecked = filters.collections.includes(col.slug);
              return (
                <label
                  key={col.id}
                  className="flex items-center gap-2 cursor-pointer hover:text-champagne-700 py-1 text-xs select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCollection(col.slug)}
                    className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 w-3.5 h-3.5"
                  />
                  <span className={isChecked ? 'font-semibold text-charcoal-900' : 'text-charcoal-700'}>
                    {col.name}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Price Presets & Range Accordion */}
      <div className="border-b border-ivory-300 pb-4">
        <button
          onClick={() => toggleGroup('price')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-widest text-charcoal-900 text-[11px] py-1"
        >
          <span>Price Range</span>
          {openGroups.price ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.price && (
          <div className="space-y-1.5 mt-3 animate-fade-in">
            {priceRanges.map((pr) => {
              const isSelected = filters.minPrice === pr.range[0] && filters.maxPrice === pr.range[1];
              return (
                <button
                  key={pr.label}
                  onClick={() => updateFilters({ ...filters, minPrice: pr.range[0], maxPrice: pr.range[1] })}
                  className={`w-full text-left py-1 px-2 rounded-xs transition-colors text-xs flex justify-between items-center ${isSelected ? 'bg-champagne-100 font-semibold text-champagne-900' : 'hover:bg-ivory-200'}`}
                >
                  <span>{pr.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 text-champagne-600" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 5. Special Badges Accordion */}
      <div className="pb-2">
        <button
          onClick={() => toggleGroup('special')}
          className="w-full flex items-center justify-between font-semibold uppercase tracking-widest text-charcoal-900 text-[11px] py-1"
        >
          <span>Special Edits</span>
          {openGroups.special ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {openGroups.special && (
          <div className="space-y-2 mt-3 animate-fade-in">
            <label className="flex items-center gap-2 cursor-pointer hover:text-champagne-700 py-1 text-xs select-none">
              <input
                type="checkbox"
                checked={filters.isNewOnly}
                onChange={(e) => updateFilters({ ...filters, isNewOnly: e.target.checked })}
                className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 w-3.5 h-3.5"
              />
              <span>New Arrivals Only</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-champagne-700 py-1 text-xs select-none">
              <input
                type="checkbox"
                checked={filters.isBestsellerOnly}
                onChange={(e) => updateFilters({ ...filters, isBestsellerOnly: e.target.checked })}
                className="rounded-xs border-ivory-400 text-champagne-600 focus:ring-champagne-400 w-3.5 h-3.5"
              />
              <span>Best Sellers Only</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-charcoal-500 font-medium">
        <Link to="/" className="hover:text-champagne-600 transition-colors">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-champagne-600 transition-colors">Shop</Link>
        {activeCategoryObj && (
          <>
            <span>/</span>
            <span className="text-charcoal-900 font-semibold">{activeCategoryObj.name}</span>
          </>
        )}
      </div>

      {/* Header Banner */}
      <div className="text-center space-y-3 py-6 border-b border-ivory-300">
        <span className="text-xs uppercase tracking-[0.3em] text-champagne-600 font-semibold block">
          Aurelia Fine Jewelry Catalog
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-light text-charcoal-900 capitalize">
          {activeCategoryObj ? activeCategoryObj.name : 'Catalog & Collections'}
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 max-w-lg mx-auto leading-relaxed">
          {activeCategoryObj?.description ||
            'Explore handcrafted necklaces, solitaire rings, Akoya pearl earrings, and tennis bracelets in 18K solid gold.'}
        </p>
      </div>

      {/* Active Filter Chips */}
      <ActiveFilterChips
        filters={filters}
        onUpdateFilters={updateFilters}
        onClearAll={handleClearAll}
      />

      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-ivory-50 p-4 rounded-sm border border-ivory-200 shadow-xs">
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => setIsMobileFilterOpen(true)}
            className="lg:hidden flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-ivory-200 px-3.5 py-2 rounded-xs text-charcoal-800 hover:bg-ivory-300"
          >
            <SlidersHorizontal className="w-4 h-4 text-champagne-600" />
            <span>Filter</span>
          </button>

          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-800">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'} Available
          </span>
        </div>

        {/* Sort Select */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <label className="text-xs text-charcoal-500 font-medium hidden sm:inline flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
          </label>
          <select
            value={filters.sortBy}
            onChange={(e) => updateFilters({ ...filters, sortBy: e.target.value as any })}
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

      {/* Main Grid & Desktop Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Desktop Sidebar Panel */}
        <aside className="hidden lg:block lg:col-span-1 p-6 bg-ivory-50 border border-ivory-300 rounded-sm shadow-xs h-fit">
          <div className="flex items-center justify-between border-b border-ivory-300 pb-3 mb-6">
            <h3 className="font-serif text-lg font-semibold text-charcoal-900 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-champagne-600" />
              <span>Refine Vault</span>
            </h3>
          </div>
          {FilterPanelContent}
        </aside>

        {/* Product Grid Area */}
        <main className="lg:col-span-3">
          {isLoading ? (
            <ProductGridSkeleton count={8} />
          ) : filteredProducts.length === 0 ? (
            <EmptyState
              icon={<Search className="w-8 h-8" />}
              title="No jewelry matches your selected filters"
              description="Try broadening your material choices or clearing price filters."
              actionText="Clear All Filters"
              onAction={handleClearAll}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Mobile Filter Drawer */}
      <Drawer
        isOpen={isMobileFilterOpen}
        onClose={() => setIsMobileFilterOpen(false)}
        position="left"
        size="md"
        title="Refine Vault Filters"
        footer={
          <div className="flex gap-3">
            <button
              onClick={() => {
                handleClearAll();
                setIsMobileFilterOpen(false);
              }}
              className="flex-1 py-2.5 px-4 text-xs font-semibold uppercase tracking-wider bg-ivory-200 text-charcoal-800 rounded-xs border border-ivory-300"
            >
              Clear All
            </button>
            <button
              onClick={() => setIsMobileFilterOpen(false)}
              className="flex-1 py-2.5 px-4 text-xs font-semibold uppercase tracking-wider bg-charcoal-900 text-ivory-50 rounded-xs"
            >
              Apply Filters
            </button>
          </div>
        }
      >
        <div className="py-2">{FilterPanelContent}</div>
      </Drawer>
    </div>
  );
};
