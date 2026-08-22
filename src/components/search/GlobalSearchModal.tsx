import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, History, Trash2, ArrowRight, Sparkles } from 'lucide-react';
import { productService } from '../../services/productService';
import { Product, Category, Collection } from '../../types';
import { useRecentSearches } from '../../hooks/useRecentSearches';
import { formatCurrency, formatINR } from '../../utils/formatters';

export interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  const { recentSearches, addRecentSearch, removeRecentSearch, clearAllRecentSearches } = useRecentSearches();

  const [query, setQuery] = useState('');
  const [suggestedProducts, setSuggestedProducts] = useState<Product[]>([]);
  const [matchingCategories, setMatchingCategories] = useState<Category[]>([]);
  const [matchingCollections, setMatchingCollections] = useState<Collection[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
      setQuery('');
    }
  }, [isOpen]);

  // Live Suggestion Search Effect
  useEffect(() => {
    if (!query.trim()) {
      setSuggestedProducts([]);
      setMatchingCategories([]);
      setMatchingCollections([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsSearching(true);
      const cleanQ = query.trim().toLowerCase();

      const [allProds, allCats, allCols] = await Promise.all([
        productService.getProducts({ searchQuery: cleanQ }),
        productService.getCategories(),
        productService.getCollections(),
      ]);

      setSuggestedProducts(allProds.slice(0, 5));
      setMatchingCategories(
        allCats.filter((c) => c.name.toLowerCase().includes(cleanQ) || c.slug.includes(cleanQ)).slice(0, 3)
      );
      setMatchingCollections(
        allCols.filter((col) => col.name.toLowerCase().includes(cleanQ) || col.slug.includes(cleanQ)).slice(0, 3)
      );
      setIsSearching(false);
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      addRecentSearch(query.trim());
      onClose();
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSelectTerm = (term: string) => {
    addRecentSearch(term);
    onClose();
    navigate(`/search?q=${encodeURIComponent(term)}`);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex flex-col justify-start">
      {/* Backdrop Overlay */}
      <div
        className="fixed inset-0 bg-charcoal-900/75 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Main Search Panel */}
      <div className="relative z-10 w-full bg-ivory-50 border-b border-ivory-300 shadow-luxury-lg animate-slide-up max-h-[90vh] flex flex-col">
        {/* Search Input Bar */}
        <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-6">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="w-6 h-6 absolute left-4 text-champagne-600 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search by ring, diamond necklace, 18k gold, pearl, SKU..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-ivory-100 border-2 border-ivory-300 focus:border-champagne-400 text-charcoal-900 font-serif text-lg sm:text-xl px-4 py-4 pl-14 pr-12 rounded-sm focus:outline-none transition-colors shadow-inner"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-14 text-charcoal-400 hover:text-charcoal-800 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="ml-3 p-2 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-ivory-200 transition-colors"
              aria-label="Close search"
            >
              <X className="w-6 h-6" />
            </button>
          </form>
        </div>

        {/* Live Content / Suggestions Area */}
        <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 pb-8 overflow-y-auto flex-1 divide-y divide-ivory-300">
          {/* 1. When query is empty -> Show Recent Searches & Popular Tags */}
          {!query.trim() && (
            <div className="space-y-6 pt-2">
              {recentSearches.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-widest text-charcoal-500 font-semibold flex items-center gap-1.5">
                      <History className="w-3.5 h-3.5 text-champagne-600" />
                      Recent Searches
                    </span>
                    <button
                      onClick={clearAllRecentSearches}
                      className="text-[11px] text-rose-600 hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Clear All
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <span
                        key={term}
                        className="inline-flex items-center gap-2 bg-ivory-200 hover:bg-champagne-100 text-charcoal-800 text-xs px-3 py-1.5 rounded-full border border-ivory-300 transition-colors group cursor-pointer"
                        onClick={() => handleSelectTerm(term)}
                      >
                        <span>{term}</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeRecentSearch(term);
                          }}
                          className="text-charcoal-400 hover:text-rose-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-4 border-t border-ivory-200">
                <span className="text-xs uppercase tracking-widest text-charcoal-500 font-semibold block">
                  Popular Vault Searches
                </span>
                <div className="flex flex-wrap gap-2">
                  {['Aurora Diamond', 'Akoya Pearl Studs', 'Gold Herringbone Chain', 'Solitaire Engagement Ring', 'Tennis Bracelet'].map((term) => (
                    <button
                      key={term}
                      onClick={() => handleSelectTerm(term)}
                      className="text-xs bg-ivory-100 border border-ivory-300 hover:border-champagne-400 text-charcoal-800 px-3.5 py-1.5 rounded-sm transition-colors font-medium flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3 text-champagne-600" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. When query exists -> Live Product & Metadata Suggestions */}
          {query.trim() && (
            <div className="space-y-6 pt-4">
              {/* Category & Collection Suggestions */}
              {(matchingCategories.length > 0 || matchingCollections.length > 0) && (
                <div className="flex flex-wrap gap-3 py-2">
                  {matchingCategories.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onClose();
                        navigate(`/shop/${c.slug}`);
                      }}
                      className="text-xs bg-champagne-100 text-champagne-900 border border-champagne-300 px-3 py-1.5 rounded-full font-semibold hover:bg-champagne-200 transition-colors"
                    >
                      Category: {c.name} &rarr;
                    </button>
                  ))}
                  {matchingCollections.map((col) => (
                    <button
                      key={col.id}
                      onClick={() => {
                        onClose();
                        navigate(`/shop?collection=${col.slug}`);
                      }}
                      className="text-xs bg-charcoal-800 text-ivory-50 border border-charcoal-700 px-3 py-1.5 rounded-full font-semibold hover:bg-charcoal-900 transition-colors"
                    >
                      Collection: {col.name} &rarr;
                    </button>
                  ))}
                </div>
              )}

              {/* Product Live Match List */}
              <div className="space-y-3">
                <span className="text-xs uppercase tracking-widest text-charcoal-500 font-semibold block">
                  Product Matches ({suggestedProducts.length})
                </span>

                {isSearching ? (
                  <p className="text-xs text-charcoal-400 py-4 animate-pulse">Searching luxury vault...</p>
                ) : suggestedProducts.length === 0 ? (
                  <p className="text-xs text-charcoal-500 py-4">No direct matching products found for "{query}". Press Enter to view all search results.</p>
                ) : (
                  <div className="divide-y divide-ivory-200">
                    {suggestedProducts.map((prod) => (
                      <div
                        key={prod.id}
                        onClick={() => {
                          addRecentSearch(query);
                          onClose();
                          navigate(`/product/${prod.slug}`);
                        }}
                        className="py-3 flex items-center justify-between hover:bg-ivory-100/80 px-2 rounded-sm cursor-pointer transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.images[0]?.url}
                            alt=""
                            className="w-12 h-12 rounded-xs object-cover bg-ivory-200 border border-ivory-300"
                          />
                          <div>
                            <p className="font-serif font-semibold text-charcoal-900 text-sm group-hover:text-champagne-600 transition-colors">
                              {prod.name}
                            </p>
                            <p className="text-xs text-charcoal-500">
                              {prod.categoryName} &bull; {prod.material}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="font-serif font-bold text-sm text-charcoal-900">
                            {formatINR(prod.price)}
                          </span>
                          <span className="text-[11px] text-charcoal-400 block font-mono">
                            (${prod.price})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* View All Search Results Footer Action */}
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="w-full py-3 bg-charcoal-900 text-ivory-50 text-xs uppercase tracking-widest font-semibold rounded-xs hover:bg-charcoal-800 transition-colors flex items-center justify-center gap-2"
              >
                <span>View All Search Results for "{query}"</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
