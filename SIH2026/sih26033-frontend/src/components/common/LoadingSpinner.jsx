import React from 'react';

/**
 * LoadingSpinner component
 *
 * @param {Object} props
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Spinner size
 * @param {string} [props.color='text-farm-600'] - Tailwind text color class
 * @param {string} [props.text] - Optional status text displayed below or beside spinner
 * @param {string} [props.className] - Optional custom CSS classes
 */
export default function LoadingSpinner({
  size = 'md',
  color = 'text-farm-600',
  text,
  className = '',
}) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  }[size] || 'w-8 h-8';

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }[size] || 'text-sm';

  return (
    <div
      role="status"
      aria-label={text || 'Loading'}
      className={`inline-flex flex-col items-center justify-center gap-2 ${className}`}
    >
      <svg
        className={`animate-spin ${sizeClasses} ${color}`}
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
      {text && (
        <span className={`font-medium text-slate-600 ${textSizeClasses}`}>
          {text}
        </span>
      )}
      <span className="sr-only">{text || 'Loading...'}</span>
    </div>
  );
}
