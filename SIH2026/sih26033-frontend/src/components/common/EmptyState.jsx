import React from 'react';
import Button from './Button';

/**
 * EmptyState component
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.icon] - Optional custom icon
 * @param {string} props.title - Main title text
 * @param {string} [props.description] - Descriptive text explaining the empty state
 * @param {string} [props.actionLabel] - Label for action button
 * @param {() => void} [props.onAction] - Handler when action button is clicked
 * @param {string} [props.className=''] - Additional custom classes
 */
export default function EmptyState({
  icon = null,
  title,
  description = '',
  actionLabel = '',
  onAction,
  className = '',
}) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center text-center p-8 sm:p-12
        rounded-2xl border-2 border-dashed border-slate-200 bg-white/60
        ${className}
      `.trim()}
    >
      <div className="w-16 h-16 mb-4 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400">
        {icon || (
          <svg
            className="w-8 h-8 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3l3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z"
            />
          </svg>
        )}
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-slate-800">
        {title}
      </h3>

      {description && (
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm">
          {description}
        </p>
      )}

      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="primary" size="md" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
