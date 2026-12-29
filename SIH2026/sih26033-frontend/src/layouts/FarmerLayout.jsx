import { useState } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  ChartBarIcon,
  TruckIcon,
  CurrencyRupeeIcon,
  MegaphoneIcon,
  Bars3Icon,
  XMarkIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

const farmerNavItems = [
  { path: '/farmer/dashboard', label: 'Dashboard', icon: HomeIcon },
  { path: '/farmer/add-produce', label: 'Add Produce', icon: PlusCircleIcon },
  { path: '/farmer/my-produce', label: 'My Produce', icon: ClipboardDocumentListIcon },
  { path: '/farmer/nearby-demand', label: 'Nearby Demand', icon: ChartBarIcon },
  { path: '/farmer/orders', label: 'Orders', icon: MegaphoneIcon },
  { path: '/farmer/collection', label: 'Collection', icon: TruckIcon },
  { path: '/farmer/earnings', label: 'Earnings', icon: CurrencyRupeeIcon },
  { path: '/farmer/profile', label: 'Profile', icon: UserCircleIcon },
];

export default function FarmerLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-30 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded-lg hover:bg-gray-100"
          aria-label="Open menu"
        >
          <Bars3Icon className="h-6 w-6 text-gray-600" />
        </button>
        <span className="text-base font-bold text-farm-800 flex items-center gap-1.5">
          <span>👨‍🌾</span> Farmer Dashboard
        </span>
        <div className="w-10" />
      </header>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 flex flex-col transform transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top of Side Navbar: Dashboard Specification Banner */}
        <div className="bg-gradient-to-r from-farm-600 to-farm-700 text-white px-4 py-3 border-b border-farm-800/30 shadow-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">👨‍🌾</span>
            <div>
              <span className="text-xs font-black tracking-wider uppercase block leading-tight">
                Farmer Dashboard
              </span>
              <span className="text-[10px] text-farm-100 font-medium block">
                Producer & Crop Hub
              </span>
            </div>
          </div>
          <span className="text-[9px] font-black uppercase tracking-wider bg-farm-800/60 text-farm-100 px-1.5 py-0.5 rounded border border-farm-400/30">
            Producer
          </span>
        </div>

        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <Link to="/farmer/dashboard" className="flex items-center gap-2">
            <span className="text-2xl">🌿</span>
            <div>
              <span className="text-lg font-bold text-farm-700 block leading-tight">FarmDirect</span>
              <span className="text-[10px] text-farm-700 font-bold uppercase tracking-wider block">
                Farmer Portal
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 rounded hover:bg-gray-100"
            aria-label="Close menu"
          >
            <XMarkIcon className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* User info */}
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-farm-100 border border-farm-200 overflow-hidden flex items-center justify-center text-xl shrink-0">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                '👨‍🌾'
              )}
            </div>
            <div>
              <p className="font-semibold text-gray-800 text-sm">{user?.name || 'Farmer'}</p>
              <p className="text-xs text-gray-500">{user?.location || 'Bhimavaram'}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-3 flex-1 overflow-y-auto">
          {farmerNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-farm-50 text-farm-700 border-l-3 border-farm-600'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                }`}
              >
                <Icon className={`h-5 w-5 ${isActive ? 'text-farm-600' : 'text-gray-400'}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-3 border-t border-gray-100">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 w-full"
          >
            <ArrowRightOnRectangleIcon className="h-5 w-5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}
