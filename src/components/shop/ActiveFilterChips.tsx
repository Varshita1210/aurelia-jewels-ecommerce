import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { ExtendedFilterState, DEFAULT_FILTERS } from '../../utils/filterUtils';
import { formatCurrency, formatINR } from '../../utils/formatters';

export interface ActiveFilterChipsProps {
  filters: ExtendedFilterState;
  onUpdateFilters: (newFilters: ExtendedFilterState) => void;
  onClearAll: () => void;
}

export const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  filters,
  onUpdateFilters,
  onClearAll,
}) => {
  const chips: { key: string; label: string; onRemove: () => void }[] = [];

  // 1. Search Query Chip
  if (filters.searchQuery) {
    chips.push({
      key: 'search',
      label: `Search: "${filters.searchQuery}"`,
      onRemove: () => onUpdateFilters({ ...filters, searchQuery: '' }),
    });
  }

  // 2. Category Chips
  filters.categories.forEach((cat) => {
    chips.push({
      key: `cat-${cat}`,
      label: `Category: ${cat.charAt(0).toUpperCase() + cat.slice(1)}`,
      onRemove: () =>
        onUpdateFilters({
          ...filters,
          categories: filters.categories.filter((c) => c !== cat),
        }),
    });
  });

  // 3. Material Chips
  filters.materials.forEach((mat) => {
    chips.push({
      key: `mat-${mat}`,
      label: `Material: ${mat}`,
      onRemove: () =>
        onUpdateFilters({
          ...filters,
          materials: filters.materials.filter((m) => m !== mat),
        }),
    });
  });

  // 4. Collection Chips
  filters.collections.forEach((col) => {
    chips.push({
      key: `col-${col}`,
      label: `Collection: ${col.charAt(0).toUpperCase() + col.slice(1)}`,
      onRemove: () =>
        onUpdateFilters({
          ...filters,
          collections: filters.collections.filter((c) => c !== col),
        }),
    });
  });

  // 5. Price Chip
  if (filters.minPrice > 0 || filters.maxPrice < 10000) {
    chips.push({
      key: 'price',
      label: `Price: ${formatINR(filters.minPrice)} – ${filters.maxPrice >= 10000 ? '₹8,30,000+' : formatINR(filters.maxPrice)}`,
      onRemove: () => onUpdateFilters({ ...filters, minPrice: 0, maxPrice: 10000 }),
    });
  }

  // 6. Availability Chip
  if (filters.availability !== 'all') {
    const labels = {
      inStock: 'In Stock Only',
      lowStock: 'Low Stock (< 5 left)',
      outOfStock: 'Sold Out Items',
    };
    chips.push({
      key: 'availability',
      label: labels[filters.availability as keyof typeof labels] || filters.availability,
      onRemove: () => onUpdateFilters({ ...filters, availability: 'all' }),
    });
  }

  // 7. Special Badges
  if (filters.isNewOnly) {
    chips.push({
      key: 'isNew',
      label: 'New Arrivals',
      onRemove: () => onUpdateFilters({ ...filters, isNewOnly: false }),
    });
  }
  if (filters.isBestsellerOnly) {
    chips.push({
      key: 'isBestseller',
      label: 'Best Sellers',
      onRemove: () => onUpdateFilters({ ...filters, isBestsellerOnly: false }),
    });
  }

  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 py-3 px-4 bg-ivory-50/80 rounded-sm border border-ivory-200 animate-fade-in">
      <span className="text-[11px] uppercase tracking-wider font-semibold text-charcoal-500 mr-1">
        Active Filters:
      </span>

      {chips.map((chip) => (
        <span
          key={chip.key}
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-champagne-100/90 text-champagne-900 border border-champagne-300 text-xs font-medium rounded-full shadow-2xs hover:bg-champagne-200 transition-colors"
        >
          <span>{chip.label}</span>
          <button
            onClick={chip.onRemove}
            className="p-0.5 rounded-full hover:bg-champagne-300/60 transition-colors"
            title="Remove filter"
          >
            <X className="w-3 h-3 text-champagne-800" />
          </button>
        </span>
      ))}

      <button
        onClick={onClearAll}
        className="inline-flex items-center gap-1 text-xs text-rose-700 hover:text-rose-900 font-semibold px-2 py-1 hover:underline ml-auto"
      >
        <RotateCcw className="w-3 h-3" />
        <span>Clear All</span>
      </button>
    </div>
  );
};
