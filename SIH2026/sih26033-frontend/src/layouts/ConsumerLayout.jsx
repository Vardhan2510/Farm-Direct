import { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import {
  HomeIcon,
  ShoppingCartIcon,
  ClipboardDocumentListIcon,
  MapPinIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';

const consumerNavItems = [
  { path: '/home', label: 'Fresh Market', icon: HomeIcon },
  { path: '/community-buying', label: 'Community Buying (1km)', icon: UserGroupIcon },
  { path: '/orders', label: 'My Orders', icon: ClipboardDocumentListIcon },
  { path: '/cart', label: 'My Cart', icon: ShoppingCartIcon, hasBadge: true },
  { path: '/profile', label: 'My Profile', icon: UserCircleIcon },
];

export default function ConsumerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-16 lg:pb-0">
      {/* Mobile drawer overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Side Navbar for Consumer Dashboard (Desktop Fixed & Mobile Drawer) */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top of Side Navbar: Dashboard Specification Banner */}
        <div className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-4 py-3 border-b border-emerald-800/30 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛒</span>
            <div>
              <span className="text-xs font-black tracking-wider uppercase block leading-tight">
                Consumer Dashboard
              </span>
              <span className="text-[10px] text-emerald-100 font-medium block">
                Fresh Farm Marketplace
              </span>
            </div>
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-800/60 text-emerald-100 px-1.5 py-0.5 rounded border border-emerald-400/30">
            Consumer
          </span>
        </div>

        {/* Brand Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <Link to="/home" className="flex items-center gap-2" onClick={() => setSidebarOpen(false)}>
            <span className="text-2xl">🌿</span>
            <div>
              <span className="text-lg font-black text-farm-700 block leading-tight">FarmDirect</span>
              <span className="text-[10px] text-emerald-700 font-bold tracking-wider uppercase block">
                Consumer Dashboard
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100"
            aria-label="Close menu"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* User Card */}
        <div className="p-4 border-b border-gray-100 bg-slate-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-farm-100 border border-farm-200 overflow-hidden flex items-center justify-center text-xl shadow-xs shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                '🛒'
              )}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-900 text-sm truncate">{user?.name || 'Consumer'}</p>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <MapPinIcon className="w-3 h-3 text-farm-600 shrink-0" />
                <span className="truncate">{user?.location || 'Bhimavaram'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Side Navbar Links with My Orders */}
        <nav className="p-3 flex-1 overflow-y-auto space-y-1">
          <div className="px-3 pt-2 pb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Menu Navigation
          </div>
          {consumerNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path === '/orders' && location.pathname.startsWith('/tracking'));

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-farm-50 text-farm-800 font-bold border border-farm-200/80 shadow-2xs'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-farm-700' : 'text-gray-400'}`} />
                  <span>{item.label}</span>
                </div>

                {item.hasBadge && itemCount > 0 && (
                  <span className="bg-farm-600 text-white text-xs font-black px-2 py-0.5 rounded-full">
                    {itemCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zero Commission Trust Badge */}
        <div className="p-3.5 m-3 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-900 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold">
            <SparklesIcon className="w-4 h-4 text-emerald-600" />
            <span>Direct Farm Freshness</span>
          </div>
          <p className="text-[11px] text-emerald-800 leading-snug">
            Harvested morning of delivery from local Godavari farms.
          </p>
        </div>

        {/* Sidebar Footer Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 w-full transition-colors cursor-pointer"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Top Header */}
      <header className="fixed top-0 left-0 lg:left-64 right-0 z-30 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100 cursor-pointer"
              aria-label="Open sidebar navigation"
            >
              <Bars3Icon className="h-6 w-6" />
            </button>
            <Link to="/home" className="flex items-center gap-2 lg:hidden">
              <span className="text-base font-bold text-farm-800 flex items-center gap-1.5">
                <span>🛒</span> Consumer Dashboard
              </span>
            </Link>
            <div className="hidden lg:flex items-center gap-2 text-sm text-gray-600">
              <MapPinIcon className="h-4 w-4 text-farm-600" />
              <span>Hub: <strong>{user?.location || 'Regional Market'}</strong></span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/orders"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-farm-700 bg-farm-50 hover:bg-farm-100 border border-farm-200 transition-colors"
            >
              <ClipboardDocumentListIcon className="w-4 h-4" />
              <span>My Orders</span>
            </Link>

            <Link
              to="/cart"
              className="relative p-2 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors"
              aria-label="Cart"
            >
              <ShoppingCartIcon className="h-6 w-6" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-farm-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {itemCount}
                </span>
              )}
            </Link>

            <Link
              to="/profile"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-gray-100 text-gray-700 hover:text-farm-700 transition-colors"
              aria-label="Profile"
            >
              <UserCircleIcon className="h-6 w-6 text-gray-500" />
              <span className="text-xs font-bold hidden md:inline">{user?.name || 'Profile'}</span>
            </Link>

            <button
              onClick={handleLogout}
              className="hidden sm:block p-2 rounded-xl hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors cursor-pointer"
              aria-label="Logout"
            >
              <ArrowRightOnRectangleIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Outlet */}
      <main className="lg:ml-64 pt-16 min-h-screen">
        <Outlet />
      </main>

      {/* Bottom mobile nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-4 py-2 shadow-lg">
        <div className="flex items-center justify-around">
          {consumerNavItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location.pathname === item.path ||
              (item.path === '/orders' && location.pathname.startsWith('/tracking'));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-xs font-semibold ${
                  isActive ? 'text-farm-600 font-bold' : 'text-gray-500'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-farm-600' : 'text-gray-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
