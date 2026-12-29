import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="bg-white border-t border-gray-200 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-lg font-bold text-farm-700 mb-2">🌿 FarmDirect</h3>
              <p className="text-sm text-gray-600">
                Connecting farmers directly to households. Fair prices, fresh produce, smarter logistics.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Quick Links</h4>
              <ul className="space-y-1 text-sm text-gray-500">
                <li>About Us</li>
                <li>How It Works</li>
                <li>For Farmers</li>
                <li>For Buyers</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Contact</h4>
              <p className="text-sm text-gray-500">Bhimavaram, West Godavari</p>
              <p className="text-sm text-gray-500">Andhra Pradesh, India</p>
              <p className="text-sm text-gray-500 mt-1">support@farmdirect.in</p>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100 text-center text-xs text-gray-400">
            © 2026 FarmDirect. All rights reserved. | SIH 2026 - Problem Statement 26033
          </div>
        </div>
      </footer>
    </div>
  );
}
