import React from 'react';

/**
 * FilterBar component for filtering listings/data
 *
 * @param {Object} props
 * @param {Array<{ key: string, label: string, options: Array<{ value: string|number, label: string }> }>} props.filters - Filter specifications
 * @param {Record<string, any>} [props.activeFilters={}] - Current active filter state
 * @param {(key: string, value: any) => void} props.onChange - Handler called when any filter value changes
 * @param {() => void} [props.onClearAll] - Optional direct clear all handler
 * @param {string} [props.className=''] - Additional container classes
 */
export default function FilterBar({
  filters = [],
  activeFilters = {},
  onChange,
  onClearAll,
  className = '',
}) {
  const hasActiveFilters = Boolean(
    activeFilters &&
      Object.values(activeFilters).some(
        (val) => val !== undefined && val !== null && val !== '' && val !== 'all'
      )
  );

  const handleClearAll = () => {
    if (onClearAll) {
      onClearAll();
      return;
    }
    if (onChange) {
      filters.forEach((filter) => {
        if (
          activeFilters[filter.key] !== undefined &&
          activeFilters[filter.key] !== '' &&
          activeFilters[filter.key] !== 'all'
        ) {
          onChange(filter.key, '');
        }
      });
    }
  };

  return (
    <div
      className={`
        flex flex-wrap items-center gap-3 py-2
        ${className}
      `.trim()}
      role="region"
      aria-label="Filter options"
    >
      {/* Filter Dropdowns */}
      {filters.map((filter) => {
        const currentValue = activeFilters[filter.key] ?? '';
        const isFilterActive =
          currentValue !== '' && currentValue !== 'all' && currentValue !== undefined;

        return (
          <div key={filter.key} className="relative flex-1 sm:flex-initial min-w-[140px]">
            <label htmlFor={`filter-${filter.key}`} className="sr-only">
              {filter.label}
            </label>
            <select
              id={`filter-${filter.key}`}
              value={currentValue}
              onChange={(e) => onChange?.(filter.key, e.target.value)}
              className={`
                w-full appearance-none pl-3.5 pr-8 py-2 text-xs sm:text-sm rounded-xl border
                transition-all duration-150 cursor-pointer shadow-sm focus:outline-none focus:ring-2 focus:ring-farm-200
                ${
                  isFilterActive
                    ? 'bg-farm-50/70 border-farm-400 text-farm-900 font-medium focus:border-farm-500'
                    : 'bg-white border-slate-300 text-slate-700 hover:border-slate-400 focus:border-farm-500'
                }
              `}
            >
              <option value="">All {filter.label}</option>
              {filter.options?.map((option) => (
                <option key={String(option.value)} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {/* Custom dropdown chevron */}
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400" aria-hidden="true">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </div>
          </div>
        );
      })}

      {/* Clear All button */}
      {hasActiveFilters && (
        <button
          type="button"
          onClick={handleClearAll}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 rounded-xl border border-slate-300 hover:border-red-200 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-red-200"
          aria-label="Clear all applied filters"
        >
          <svg className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-500" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
          <span>Clear All</span>
        </button>
      )}
    </div>
  );
}
