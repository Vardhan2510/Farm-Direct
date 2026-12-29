import React from 'react';
import LoadingSpinner from './LoadingSpinner';

/**
 * Button component
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Button label or nested content
 * @param {'primary' | 'secondary' | 'ghost' | 'danger'} [props.variant='primary'] - Visual style variant
 * @param {'sm' | 'md' | 'lg'} [props.size='md'] - Button size
 * @param {() => void} [props.onClick] - Click handler
 * @param {boolean} [props.disabled=false] - Whether button is disabled
 * @param {boolean} [props.loading=false] - Whether button is in loading state
 * @param {React.ReactNode} [props.icon] - Optional leading icon element
 * @param {boolean} [props.fullWidth=false] - Expand button to full width
 * @param {'button' | 'submit' | 'reset'} [props.type='button'] - Button HTML type
 * @param {string} [props.className=''] - Additional custom CSS classes
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  loading = false,
  icon = null,
  fullWidth = false,
  type = 'button',
  className = '',
  ...rest
}) {
  const baseClasses =
    'relative inline-flex items-center justify-center font-medium select-none transition-all duration-150 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

  const variantClasses = {
    primary:
      'bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white shadow-sm focus-visible:ring-farm-500 border border-transparent',
    secondary:
      'bg-white hover:bg-farm-50 active:bg-farm-100 text-slate-700 hover:text-farm-700 border border-slate-300 hover:border-farm-400 shadow-sm focus-visible:ring-farm-500',
    ghost:
      'bg-transparent hover:bg-farm-50 active:bg-farm-100 text-farm-700 hover:text-farm-800 focus-visible:ring-farm-500 border border-transparent',
    danger:
      'bg-red-600 hover:bg-red-700 active:bg-red-800 text-white shadow-sm focus-visible:ring-red-500 border border-transparent',
  }[variant] || 'bg-farm-600 hover:bg-farm-700 text-white';

  const sizeClasses = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 rounded-md',
    md: 'text-sm px-4 py-2 gap-2 rounded-lg',
    lg: 'text-base px-5 py-2.5 gap-2.5 rounded-xl',
  }[size] || 'text-sm px-4 py-2 gap-2 rounded-lg';

  const spinnerSize = size === 'lg' ? 'md' : 'sm';
  const spinnerColor =
    variant === 'secondary' || variant === 'ghost'
      ? 'text-farm-600'
      : 'text-white';

  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      className={`
        ${baseClasses}
        ${variantClasses}
        ${sizeClasses}
        ${fullWidth ? 'w-full' : ''}
        ${isDisabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'cursor-pointer'}
        ${className}
      `.trim()}
      {...rest}
    >
      {loading ? (
        <>
          <LoadingSpinner size={spinnerSize} color={spinnerColor} />
          {children && <span>{children}</span>}
        </>
      ) : (
        <>
          {icon && (
            <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
              {icon}
            </span>
          )}
          {children && <span>{children}</span>}
        </>
      )}
    </button>
  );
}
