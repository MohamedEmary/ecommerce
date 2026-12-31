import { cn } from '@/lib/utils';

export type SortOption = 'bestsellers' | 'price-asc' | 'price-desc' | 'rating';

const SORT_OPTIONS: ReadonlySet<string> = new Set<SortOption>([
  'bestsellers',
  'price-asc',
  'price-desc',
  'rating',
]);

function isSortOption(value: string): value is SortOption {
  return SORT_OPTIONS.has(value);
}

interface ProductFiltersProps {
  categories: string[];
  activeFilter: string;
  sortBy: SortOption;
  onFilterChange: (filter: string) => void;
  onSortChange: (sort: SortOption) => void;
}

export default function ProductFilters({
  categories,
  activeFilter,
  sortBy,
  onFilterChange,
  onSortChange,
}: ProductFiltersProps) {
  const filters = ['All', 'On Sale', ...categories];

  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map((filter) => {
          const isActive = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => onFilterChange(filter)}
              aria-pressed={isActive}
              className={cn(
                'shrink-0 rounded-full border px-4 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm',
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-muted',
              )}
            >
              {filter}
            </button>
          );
        })}
      </div>

      <label className="flex shrink-0 items-center gap-2 text-xs font-medium text-secondary-foreground sm:text-sm">
        <span>Sort:</span>
        <select
          value={sortBy}
          onChange={(event) => {
            const next = event.target.value;
            if (isSortOption(next)) {
              onSortChange(next);
            }
          }}
          className="h-9 rounded-md border border-border bg-card px-3 text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm"
        >
          <option value="bestsellers">Bestsellers</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Highest Rated</option>
        </select>
      </label>
    </div>
  );
}
