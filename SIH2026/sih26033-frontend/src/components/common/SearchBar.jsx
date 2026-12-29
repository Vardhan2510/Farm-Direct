import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * SearchBar component with debounce
 *
 * @param {Object} props
 * @param {string} [props.value] - Controlled search value
 * @param {(value: string | React.ChangeEvent<HTMLInputElement>) => void} [props.onChange] - Change handler
 * @param {string} [props.placeholder='Search...'] - Placeholder text
 * @param {(query: string) => void} [props.onSearch] - Debounced search callback (300ms)
 * @param {string} [props.className=''] - Additional custom classes
 */
export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search crops, produce, farmers...',
  onSearch,
  className = '',
}) {
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(value ?? '');
  const timerRef = useRef(null);

  const displayValue = isControlled ? value : internalValue;

  // Clean up debounce timer on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerSearch = useCallback(
    (query) => {
      if (onSearch) {
        onSearch(query);
      }
    },
    [onSearch]
  );

  const handleChange = (e) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setInternalValue(newValue);
    }

    if (onChange) {
      onChange(e);
    }

    if (onSearch) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        triggerSearch(newValue);
      }, 300);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      triggerSearch(displayValue);
    }
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    if (onChange) {
      onChange({ target: { value: '' } });
    }
    if (onSearch) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      triggerSearch('');
    }
  };

  return (
    <div className={`relative flex items-center w-full ${className}`}>
      {/* Magnifying Glass Icon */}
      <span className="absolute left-3.5 text-slate-400 pointer-events-none flex items-center" aria-hidden="true">
        <svg
          className="w-4 h-4 sm:w-5 sm:h-5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="2"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
      </span>

      <input
        type="search"
        value={displayValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-800 placeholder-slate-400 shadow-sm focus:outline-none focus:border-farm-500 focus:ring-2 focus:ring-farm-200 transition-all duration-150"
      />

      {/* Clear Button */}
      {displayValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search text"
          className="absolute right-2.5 p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
