import React from 'react';
import { Link, useLocation, useInRouterContext } from 'react-router-dom';

/**
 * Portable Link wrapper supporting React Router and standard anchor fallback
 */
function NavItemLink({ to, children, className = '', onClick, title, ...rest }) {
  const inRouter = useInRouterContext();

  if (inRouter) {
    return (
      <Link to={to} className={className} onClick={onClick} title={title} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a href={to} className={className} onClick={onClick} title={title} {...rest}>
      {children}
    </a>
  );
}

/**
 * Sidebar navigation component
 *
 * @param {Object} props
 * @param {Array<{ path: string, label: string, icon: React.ReactNode, badge?: string|number }>} [props.items=[]] - Nav items
 * @param {boolean} [props.isOpen=true] - Expanded state (desktop) / Open state (mobile)
 * @param {() => void} [props.onToggle] - Toggle expanded/open state
 * @param {string} [props.className=''] - Additional container classes
 */
export default function Sidebar({
  items = [],
  isOpen = true,
  onToggle,
  className = '',
}) {
  const location = useLocation();
  const currentPath = location?.pathname || '/';

  const isItemActive = (path) => {
    if (path === '/') return currentPath === '/';
    return currentPath.startsWith(path);
  };

  return (
    <>
      {/* MOBILE OVERLAY & SLIDE-IN DRAWER */}
      <div
        className={`
          fixed inset-0 z-50 md:hidden transition-all duration-300 ease-in-out
          ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
        `}
        aria-hidden={!isOpen}
      >
        {/* Backdrop */}
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
          onClick={onToggle}
        />

        {/* Sliding Panel */}
        <aside
          className={`
            fixed inset-y-0 left-0 w-72 max-w-[80vw] bg-white shadow-2xl flex flex-col z-10
            transform transition-transform duration-300 ease-in-out
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          `}
          aria-label="Mobile Navigation"
        >
          {/* Mobile Header with Close Button */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-farm-600 flex items-center justify-center text-white text-base">
                🌿
              </span>
              <span className="font-bold text-slate-800 text-lg">FarmDirect</span>
            </div>
            <button
              type="button"
              onClick={onToggle}
              aria-label="Close sidebar"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {items.map((item) => {
              const active = isItemActive(item.path);
              return (
                <NavItemLink
                  key={item.path}
                  to={item.path}
                  onClick={onToggle}
                  className={`
                    flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors
                    ${
                      active
                        ? 'bg-farm-100 text-farm-800 font-semibold border-r-4 border-farm-600'
                        : 'text-slate-600 hover:text-farm-700 hover:bg-farm-50'
                    }
                  `}
                >
                  <span className={`shrink-0 ${active ? 'text-farm-700' : 'text-slate-400'}`}>
                    {item.icon}
                  </span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-farm-200 text-farm-800">
                      {item.badge}
                    </span>
                  )}
                </NavItemLink>
              );
            })}
          </nav>
        </aside>
      </div>

      {/* DESKTOP SIDEBAR */}
      <aside
        aria-label="Sidebar Navigation"
        className={`
          hidden md:flex flex-col bg-white border-r border-slate-200 shrink-0
          transition-all duration-300 ease-in-out select-none
          ${isOpen ? 'w-60' : 'w-16'}
          ${className}
        `}
      >
        {/* Toggle Collapse Button */}
        <div className="flex items-center justify-end px-3 py-3 border-b border-slate-100">
          <button
            type="button"
            onClick={onToggle}
            aria-label={isOpen ? 'Collapse sidebar' : 'Expand sidebar'}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-farm-50 transition-colors"
          >
            <svg
              className={`w-5 h-5 transform transition-transform duration-200 ${isOpen ? '' : 'rotate-180'}`}
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M18.75 19.5l-7.5-7.5 7.5-7.5m-6 15L5.25 12l7.5-7.5" />
            </svg>
          </button>
        </div>

        {/* Item Links */}
        <nav className="flex-1 overflow-y-auto px-2 py-4 space-y-1">
          {items.map((item) => {
            const active = isItemActive(item.path);
            return (
              <NavItemLink
                key={item.path}
                to={item.path}
                title={!isOpen ? item.label : undefined}
                className={`
                  flex items-center rounded-xl text-sm font-medium transition-all duration-150 group relative
                  ${isOpen ? 'px-3 py-2.5 gap-3' : 'justify-center p-2.5'}
                  ${
                    active
                      ? 'bg-farm-100 text-farm-800 font-semibold border-r-4 border-farm-600'
                      : 'text-slate-600 hover:text-farm-700 hover:bg-farm-50'
                  }
                `}
              >
                <span
                  className={`shrink-0 transition-colors ${
                    active ? 'text-farm-700' : 'text-slate-400 group-hover:text-farm-600'
                  }`}
                >
                  {item.icon}
                </span>

                {isOpen && <span className="flex-1 truncate">{item.label}</span>}

                {isOpen && item.badge !== undefined && (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-farm-200 text-farm-800">
                    {item.badge}
                  </span>
                )}

                {/* Floating tooltip when collapsed */}
                {!isOpen && (
                  <span className="absolute left-full ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded-md shadow-md whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50">
                    {item.label}
                  </span>
                )}
              </NavItemLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
