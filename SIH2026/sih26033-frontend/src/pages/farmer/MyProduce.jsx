import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProducts, updateProduct } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import {
  PlusIcon,
  PencilSquareIcon,
  PauseIcon,
  PlayIcon,
  TagIcon,
  CalendarDaysIcon,
  ScaleIcon,
} from '@heroicons/react/24/outline';
import { getProduceImageUrl } from '../../utils/produceImages';

/**
 * MyProduce Page
 * Displays all active and paused produce listed by the logged-in farmer with quick edit & status toggles.
 */
export default function MyProduce() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [productsList, setProductsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Edit modal state
  const [editingProduct, setEditingProduct] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [notification, setNotification] = useState('');

  const fetchProduce = async () => {
    setLoading(true);
    setError(null);
    try {
      const currentFarmerId = user?.farmerId || (user?.email?.includes('ravi') ? 'F001' : user?.id);
      const res = await getProducts({ farmerId: currentFarmerId, userId: user?.id });
      if (res.success && res.data) {
        // Ensure every item has a status field (default 'Active')
        const items = res.data.map((item) => ({
          ...item,
          status: item.status || 'Active',
        }));
        setProductsList(items);
      } else {
        setError(res.error || 'Failed to fetch produce');
      }
    } catch (err) {
      setError(err.message || 'Error loading produce');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduce();
  }, [user]);

  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === 'Paused' ? 'Active' : 'Paused';
    try {
      const res = await updateProduct(product.id, { status: nextStatus });
      if (res.success) {
        setProductsList((prev) =>
          prev.map((p) =>
            p.id === product.id ? { ...p, status: nextStatus } : p
          )
        );
        showToast(
          `Listing ${product.name} is now ${nextStatus.toLowerCase()}`
        );
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setEditPrice(String(product.pricePerKg));
    setEditQuantity(String(product.availableKg));
  };

  const handleSaveEdit = async () => {
    if (!editingProduct) return;
    setIsUpdating(true);
    try {
      const res = await updateProduct(editingProduct.id, {
        pricePerKg: Number(editPrice),
        availableKg: Number(editQuantity),
      });

      if (res.success) {
        setProductsList((prev) =>
          prev.map((p) =>
            p.id === editingProduct.id
              ? {
                  ...p,
                  pricePerKg: Number(editPrice),
                  availableKg: Number(editQuantity),
                }
              : p
          )
        );
        setEditingProduct(null);
        showToast(`Updated ${editingProduct.name} successfully!`);
      }
    } catch (err) {
      console.error('Failed to save update:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification('');
    }, 3000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Alert */}
      {notification && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-sm font-semibold animate-slide-up">
          <span>✅</span>
          <span>{notification}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span>My Produce</span>
            <span className="text-2xl">🌾</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your live harvests, update available stock, and adjust mandi prices
          </p>
        </div>

        <Link
          to="/farmer/add-produce"
          className="inline-flex items-center justify-center gap-2 bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-colors text-sm self-start sm:self-auto cursor-pointer"
        >
          <PlusIcon className="w-5 h-5" />
          <span>Add New Produce</span>
        </Link>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Loading your produce listings..." />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700">
          <p className="font-semibold">{error}</p>
          <button
            onClick={fetchProduce}
            className="mt-3 text-xs font-bold underline cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : productsList.length === 0 ? (
        <EmptyState
          icon={<span className="text-4xl">🌾</span>}
          title="No Produce Listed Yet"
          description="Start selling directly to restaurants, hostels, and consumers in Bhimavaram without middlemen."
          actionLabel="Add Your First Produce"
          onAction={() => navigate('/farmer/add-produce')}
        />
      ) : (
        /* Produce Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {productsList.map((item) => {
            const isActive = item.status !== 'Paused';

            return (
              <div
                key={item.id}
                className={`bg-white rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md flex flex-col justify-between overflow-hidden ${
                  isActive
                    ? 'border-slate-200/90'
                    : 'border-slate-300 bg-slate-50/60 opacity-80'
                }`}
              >
                {/* Hero Image Banner */}
                <div className="w-full h-48 sm:h-52 overflow-hidden bg-slate-100 relative">
                  <img
                    src={item.imageUrl || getProduceImageUrl(item.name, item.category)}
                    alt={item.name}
                    className="w-full h-full object-cover object-center transition-transform duration-300 hover:scale-105"
                    onError={(e) => {
                      const fallback = getProduceImageUrl(item.name, item.category);
                      if (e.currentTarget.src !== fallback) {
                        e.currentTarget.src = fallback;
                      } else {
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80';
                      }
                    }}
                  />
                  {item.organic && (
                    <span className="absolute top-3 left-3 bg-white/90 backdrop-blur-xs text-farm-800 text-[11px] font-extrabold px-2.5 py-1 rounded-full shadow-xs border border-farm-200">
                      🌿 100% Organic
                    </span>
                  )}
                </div>
                <div className="p-5">
                  {/* Top Bar: Name & Status Badge */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-tight">
                        {item.name}
                      </h3>
                      <span className="text-xs text-slate-500">
                        {item.category || 'Vegetables'}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                          isActive ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {isActive ? 'Active' : 'Paused'}
                    </span>
                  </div>

                  {/* Quantity & Price Row */}
                  <div className="grid grid-cols-2 gap-2 my-4 p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 uppercase flex items-center gap-1">
                        <ScaleIcon className="w-3.5 h-3.5 text-slate-400" />
                        Available Stock
                      </span>
                      <span className="text-lg font-black text-slate-900 mt-0.5 block">
                        {item.availableKg || 0} <span className="text-xs font-normal text-slate-500">kg</span>
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] font-semibold text-slate-500 uppercase flex items-center gap-1">
                        <TagIcon className="w-3.5 h-3.5 text-slate-400" />
                        Price / kg
                      </span>
                      <span className="text-lg font-black text-farm-700 mt-0.5 block">
                        ₹{item.pricePerKg} <span className="text-xs font-normal text-slate-500">/kg</span>
                      </span>
                    </div>
                  </div>

                  {/* Badges: Quality Grade & Harvest Date */}
                  <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-semibold text-slate-500">Grade:</span>
                      <span className="font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Grade {item.qualityGrade || 'A'}
                      </span>
                      {item.organic && (
                        <span className="font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                          🌿 Organic
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 text-slate-500">
                      <CalendarDaysIcon className="w-3.5 h-3.5" />
                      <span>{formatDate(item.harvestDate) || 'Today'}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="px-5 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(item)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors cursor-pointer shadow-sm"
                  >
                    <PencilSquareIcon className="w-4 h-4 text-slate-500" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(item)}
                    className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl font-semibold text-xs transition-colors cursor-pointer shadow-sm border ${
                      isActive
                        ? 'bg-white border-amber-300 text-amber-800 hover:bg-amber-50'
                        : 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <PauseIcon className="w-4 h-4 text-amber-600" />
                        <span>Pause</span>
                      </>
                    ) : (
                      <>
                        <PlayIcon className="w-4 h-4 text-white" />
                        <span>Resume</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Produce Modal */}
      {editingProduct && (
        <Modal
          isOpen={Boolean(editingProduct)}
          onClose={() => setEditingProduct(null)}
          title={`Edit ${editingProduct.name}`}
          footer={
            <div className="flex items-center gap-3 w-full justify-end">
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={isUpdating}
                className="px-5 py-2 rounded-xl bg-farm-600 text-white text-sm font-semibold hover:bg-farm-700 flex items-center gap-2 shadow-sm cursor-pointer"
              >
                {isUpdating ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          }
        >
          <div className="space-y-4 py-2">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Available Stock (kg)
              </label>
              <input
                type="number"
                min="0"
                value={editQuantity}
                onChange={(e) => setEditQuantity(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-base font-bold text-slate-900 focus:ring-2 focus:ring-farm-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Price per kg (₹)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-bold">
                  ₹
                </span>
                <input
                  type="number"
                  min="0.1"
                  step="any"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl pl-8 pr-4 py-2.5 text-base font-bold text-farm-700 focus:ring-2 focus:ring-farm-500"
                />
              </div>
            </div>

            <p className="text-xs text-slate-500 italic">
              Changes will immediately reflect across buyer search feeds in Bhimavaram cluster.
            </p>
          </div>
        </Modal>
      )}
    </div>
  );
}
