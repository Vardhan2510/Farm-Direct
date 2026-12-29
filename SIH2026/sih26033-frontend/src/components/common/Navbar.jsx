import React, { useState } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from './Button';

/**
 * Portable Link component
 */
function SafeLink({ to, children, className = '', onClick, ...rest }) {
  const inRouter = useInRouterContext();

  if (inRouter) {
    return (
      <Link to={to} className={className} onClick={onClick} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a href={to} className={className} onClick={onClick} {...rest}>
      {children}
    </a>
  );
}

/**
 * Top Navbar component for FarmDirect marketplace
 */
export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const getUserInitials = () => {
    if (!user?.name) return 'U';
    const parts = user.name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return user.name.slice(0, 2).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* LEFT: Brand Logo */}
          <div className="flex items-center gap-3">
            <SafeLink
              to="/"
              className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500 rounded-lg"
              aria-label="FarmDirect Home"
            >
              <span className="w-10 h-10 rounded-xl bg-gradient-to-tr from-farm-600 to-emerald-400 flex items-center justify-center text-white shadow-md shadow-farm-600/20 text-xl font-bold">
                🌿
              </span>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                  Farm<span className="text-farm-600">Direct</span>
                </span>
                <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase mt-0.5">
                  Direct From Farms
                </span>
              </div>
            </SafeLink>
          </div>

          {/* CENTER: Location Display (Bhimavaram, AP) */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200 text-slate-700 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-farm-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-farm-600" />
            </span>
            <svg
              className="w-4 h-4 text-farm-600 shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            <span className="text-xs font-semibold text-slate-800 truncate max-w-[200px]">
              {user?.location || 'Bhimavaram, AP'}
            </span>
            <span className="text-[10px] text-farm-700 font-medium bg-farm-100/80 px-1.5 py-0.5 rounded">
              Hub
            </span>
          </div>

          {/* RIGHT: User Navigation / Auth actions */}
          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* User details */}
                <div className="flex items-center gap-2.5 pl-2">
                  <div className="w-9 h-9 rounded-full bg-farm-100 border border-farm-200 text-farm-800 font-bold text-xs flex items-center justify-center shadow-sm overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      getUserInitials()
                    )}
                  </div>
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 leading-tight">
                      {user?.name || 'Farmer Account'}
                    </span>
                    <span className="text-[10px] text-slate-500 font-medium capitalize">
                      {user?.role || 'Member'}
                    </span>
                  </div>
                </div>

                {/* Logout Button */}
                <button
                  type="button"
                  onClick={logout}
                  aria-label="Log out"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200 hover:border-red-200"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth="2"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75"
                    />
                  </svg>
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <SafeLink
                  to="/login"
                  className="px-3.5 py-2 text-xs font-semibold text-slate-700 hover:text-farm-600 hover:bg-farm-50 rounded-lg transition-colors"
                >
                  Log In
                </SafeLink>
                <SafeLink to="/register">
                  <Button variant="primary" size="sm">
                    Register
                  </Button>
                </SafeLink>
              </div>
            )}
          </div>

          {/* MOBILE: Hamburger Button */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500"
            >
              {mobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE DROPDOWN MENU */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3 animate-slide-up">
          {/* Location mobile badge */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700">
            <svg className="w-4 h-4 text-farm-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
            </svg>
            <span className="text-xs font-semibold text-slate-800">
              Bhimavaram, Andhra Pradesh
            </span>
          </div>

          {/* User profile or auth buttons in mobile */}
          {isAuthenticated ? (
            <div className="pt-2 border-t border-slate-100 space-y-3">
              <div className="flex items-center gap-3 px-1">
                <div className="w-10 h-10 rounded-full bg-farm-100 border border-farm-200 text-farm-800 font-bold text-sm flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    getUserInitials()
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-800">
                    {user?.name || 'Farmer Account'}
                  </div>
                  <div className="text-xs text-slate-500 capitalize">
                    {user?.role || 'Member'}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  logout();
                  closeMobileMenu();
                }}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                </svg>
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <SafeLink
                to="/login"
                onClick={closeMobileMenu}
                className="flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Log In
              </SafeLink>
              <SafeLink
                to="/register"
                onClick={closeMobileMenu}
                className="flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-farm-600 hover:bg-farm-700 rounded-xl transition-colors"
              >
                Register
              </SafeLink>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
