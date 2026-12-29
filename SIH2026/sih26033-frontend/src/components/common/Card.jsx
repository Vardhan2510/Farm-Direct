import React from 'react';

/**
 * Card component
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Card body content
 * @param {string} [props.className=''] - Additional container classes
 * @param {React.ReactNode} [props.header] - Optional card header content
 * @param {React.ReactNode} [props.footer] - Optional card footer content
 * @param {boolean} [props.hover=false] - Whether to show hover elevation effect
 * @param {() => void} [props.onClick] - Optional click handler
 * @param {'none' | 'sm' | 'md' | 'lg'} [props.padding='md'] - Body padding size
 */
export default function Card({
  children,
  className = '',
  header = null,
  footer = null,
  hover = false,
  onClick = null,
  padding = 'md',
  ...rest
}) {
  const paddingClasses = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-5',
    lg: 'p-6',
  }[padding] || 'p-5';

  const isClickable = Boolean(onClick);

  const handleKeyDown = (e) => {
    if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick(e);
    }
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={isClickable ? handleKeyDown : undefined}
      role={isClickable ? 'button' : undefined}
      tabIndex={isClickable ? 0 : undefined}
      className={`
        bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden
        ${hover ? 'hover:shadow-md hover:border-slate-200 transition-all duration-200' : ''}
        ${isClickable ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500 focus-visible:ring-offset-2' : ''}
        ${className}
      `.trim()}
      {...rest}
    >
      {header && (
        <div className="px-5 py-4 border-b border-slate-100 font-semibold text-slate-800 bg-white">
          {header}
        </div>
      )}

      <div className={paddingClasses}>
        {children}
      </div>

      {footer && (
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/70 text-slate-600 text-sm">
          {footer}
        </div>
      )}
    </div>
  );
}
