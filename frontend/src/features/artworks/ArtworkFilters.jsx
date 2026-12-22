import { Search, X } from 'lucide-react';
import { ARTWORK_CATEGORIES, SORT_OPTIONS } from '../../lib/constants';

export function ArtworkFilters({
  searchInput,
  onSearchInputChange,
  onSearchSubmit,
  onClearSearch,
  selectedCategory,
  onCategoryChange,
  sort,
  onSortChange,
}) {
  return (
    <div className="border-b border-[var(--line)] pb-6 mb-8 flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSearchSubmit();
          }}
          className="relative flex-1 max-w-md"
          role="search"
          aria-label="Search paintings"
        >
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted)] pointer-events-none"
          />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => onSearchInputChange(e.target.value)}
            placeholder="Search by title, medium, description, or tag..."
            aria-label="Search paintings"
            className="w-full rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] pl-10 pr-24 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--ink)] focus:outline-none"
          />
          {searchInput && (
            <button
              type="button"
              onClick={onClearSearch}
              aria-label="Clear search"
              className="absolute right-16 top-1/2 -translate-y-1/2 p-1 text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-xs font-medium rounded-[var(--radius-sm)] bg-[var(--page)] border border-[var(--line)] text-[var(--ink)] hover:border-[var(--ink)] cursor-pointer"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <label htmlFor="gallery-sort" className="text-xs text-[var(--muted)] whitespace-nowrap">
            Sort by
          </label>
          <select
            id="gallery-sort"
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--ink)] focus:border-[var(--ink)] focus:outline-none cursor-pointer"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div
        id="categories"
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter by painting category"
      >
        {['All', ...ARTWORK_CATEGORIES].map((category) => {
          const active =
            (category === 'All' && !selectedCategory) ||
            selectedCategory === category;

          return (
            <button
              key={category}
              type="button"
              onClick={() => onCategoryChange(category === 'All' ? '' : category)}
              aria-pressed={active}
              className={`px-3 py-1.5 text-xs font-medium rounded-[var(--radius-sm)] border transition-quiet cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[#FFFEFB] border-[var(--accent)]'
                  : 'bg-[var(--surface)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--ink)]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
