import React from 'react';

/**
 * StatusBadge component
 *
 * @param {Object} props
 * @param {string} props.status - Status string (e.g. Active, Pending, Delivered)
 * @param {'sm' | 'md'} [props.size='md'] - Badge size
 * @param {string} [props.className=''] - Additional classes
 */
export default function StatusBadge({
  status = '',
  size = 'md',
  className = '',
}) {
  const normalizedStatus = (status || '').trim().toLowerCase();

  let colorConfig = {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-400',
  };

  switch (normalizedStatus) {
    case 'active':
    case 'available':
      colorConfig = {
        bg: 'bg-emerald-50',
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        dot: 'bg-emerald-500',
      };
      break;

    case 'pending':
    case 'processing':
      colorConfig = {
        bg: 'bg-amber-50',
        text: 'text-amber-700',
        border: 'border-amber-200',
        dot: 'bg-amber-500',
      };
      break;

    case 'completed':
    case 'delivered':
      colorConfig = {
        bg: 'bg-blue-50',
        text: 'text-blue-700',
        border: 'border-blue-200',
        dot: 'bg-blue-500',
      };
      break;

    case 'cancelled':
      colorConfig = {
        bg: 'bg-red-50',
        text: 'text-red-700',
        border: 'border-red-200',
        dot: 'bg-red-500',
      };
      break;

    case 'matched':
      colorConfig = {
        bg: 'bg-purple-50',
        text: 'text-purple-700',
        border: 'border-purple-200',
        dot: 'bg-purple-500',
      };
      break;

    case 'pickup in progress':
    case 'out for delivery':
      colorConfig = {
        bg: 'bg-orange-50',
        text: 'text-orange-700',
        border: 'border-orange-200',
        dot: 'bg-orange-500',
      };
      break;

    case 'placed':
    case 'confirmed':
      colorConfig = {
        bg: 'bg-indigo-50',
        text: 'text-indigo-700',
        border: 'border-indigo-200',
        dot: 'bg-indigo-500',
      };
      break;

    default:
      break;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs font-medium gap-1',
    md: 'px-2.5 py-1 text-xs font-semibold gap-1.5',
  }[size] || 'px-2.5 py-1 text-xs font-semibold gap-1.5';

  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';

  return (
    <span
      className={`
        inline-flex items-center rounded-full border border-solid
        ${colorConfig.bg} ${colorConfig.text} ${colorConfig.border}
        ${sizeClasses}
        ${className}
      `.trim()}
    >
      <span
        className={`rounded-full shrink-0 ${dotSize} ${colorConfig.dot}`}
        aria-hidden="true"
      />
      <span>{status || 'Unknown'}</span>
    </span>
  );
}
