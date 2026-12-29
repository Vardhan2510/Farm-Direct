import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { getProfileCompleteness } from '../../utils/verificationHelper';
import Modal from '../../components/common/Modal';
import {
  UserGroupIcon,
  MapPinIcon,
  SparklesIcon,
  ClockIcon,
  CheckBadgeIcon,
  PlusIcon,
  XMarkIcon,
  ShieldCheckIcon,
  ArrowTrendingDownIcon,
  ShieldExclamationIcon,
  IdentificationIcon,
} from '@heroicons/react/24/outline';
import { getProduceImageUrl } from '../../utils/produceImages';

export default function GroupBuyingPage() {
  const { user } = useAuth();
  const [pools, setPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPool, setSelectedPool] = useState(null);
  const [pledgeQty, setPledgeQty] = useState(5);
  const [pledging, setPledging] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Requirement 4: Verification & profile completeness enforcement for ordering/pledging produce
  const completeness = getProfileCompleteness(user, user?.role || 'consumer');
  const [showVerificationModal, setShowVerificationModal] = useState(false);
  const profileLink = user?.role === 'farmer' ? '/farmer/profile' : ((user?.role || '').toLowerCase().includes('bulk') ? '/bulk/profile' : '/profile');

  // Create pool modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCrop, setNewCrop] = useState('');
  const [newCategory, setNewCategory] = useState('Vegetables');
  const [newTargetQty, setNewTargetQty] = useState(50);
  const [newInitialQty, setNewInitialQty] = useState(10);
  const [newBasePrice, setNewBasePrice] = useState(40);
  const [newTargetPrice, setNewTargetPrice] = useState(25);
  const [newDeliveryHub, setNewDeliveryHub] = useState('');
  const [availableProduceOptions, setAvailableProduceOptions] = useState([]);

  useEffect(() => {
    fetchPools();
    if (api.getProduceOptions) {
      api.getProduceOptions().then((opts) => {
        if (Array.isArray(opts)) setAvailableProduceOptions(opts);
      });
    }
  }, []);

  const fetchPools = async () => {
    setLoading(true);
    try {
      const res = await api.getGroupOrders();
      if (res && res.data) {
        setPools(res.data);
      }
    } catch (err) {
      console.error('Failed to load group buying pools:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPool = async (e) => {
    e.preventDefault();
    if (!selectedPool) return;
    // Requirement 4: Bulkbuyer and consumer can order produce after completely filling profile and completing verification
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      return;
    }

    setPledging(true);
    setError('');
    setMessage('');

    try {
      const res = await api.joinGroupOrder(selectedPool.id, {
        quantity: Number(pledgeQty),
        deliveryAddress: user?.location || selectedPool.deliveryHub || '1km Community Center Hub'
      });

      if (res && res.success) {
        setMessage(`🎉 Successfully pledged ${pledgeQty} kg! You saved directly from the local farmer.`);
        setSelectedPool(null);
        fetchPools();
      } else {
        setError(res?.error || 'Failed to join group pool');
      }
    } catch (err) {
      setError(err.message || 'An error occurred');
    } finally {
      setPledging(false);
    }
  };

  const handleCreatePool = async (e) => {
    e.preventDefault();
    // Requirement 4: Bulkbuyer and consumer can create pooled orders after profile completion and verification
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      return;
    }

    setCreating(true);
    setError('');
    setMessage('');

    try {
      const res = await api.createGroupOrder({
        cropName: newCrop,
        category: newCategory,
        targetQty: Number(newTargetQty),
        initialQty: Number(newInitialQty),
        basePrice: Number(newBasePrice),
        targetPrice: Number(newTargetPrice),
        deliveryHub: newDeliveryHub || `${user?.location || 'Bhimavaram'} Community Center (1km Hub)`,
        unit: 'kg'
      });

      if (res && res.success) {
        setMessage(`🌱 Created community pool for ${newCrop}! Pledged ${newInitialQty} kg.`);
        setShowCreateModal(false);
        setNewCrop('');
        fetchPools();
      } else {
        setError(res?.error || 'Failed to create group pool');
      }
    } catch (err) {
      setError(err.message || 'Error creating pool');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex items-center justify-center text-9xl">
          👥
        </div>
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 bg-emerald-900/60 backdrop-blur-xs px-3 py-1 rounded-full text-xs font-bold text-emerald-200 border border-emerald-500/30">
            <UserGroupIcon className="w-4 h-4" />
            <span>Community Demand Aggregation</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Group Buying & 1km Hub Pickup
          </h1>
          <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
            Join nearby neighbors in your 1km radius to aggregate orders directly from farmers. 
            Reap wholesale direct prices and collect your harvest at a central neighborhood hub with <strong>₹0 middleman markups</strong>.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <button
              onClick={() => {
                if (!completeness.isComplete) {
                  setShowVerificationModal(true);
                  return;
                }
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 bg-white text-emerald-900 px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-50 transition shadow-md cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Start New Community Pool
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-4 py-3 rounded-2xl flex items-center justify-between shadow-xs">
          <span className="font-semibold text-sm">{message}</span>
          <button onClick={() => setMessage('')} className="text-emerald-600 hover:text-emerald-800">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}
      {error && (
        <div className="bg-rose-50 border border-rose-300 text-rose-800 px-4 py-3 rounded-2xl flex items-center justify-between shadow-xs">
          <span className="font-semibold text-sm">{error}</span>
          <button onClick={() => setError('')} className="text-rose-600 hover:text-rose-800">
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Verification Warning Banner if Profile is Incomplete or ID unverified */}
      {!completeness.isComplete && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldExclamationIcon className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-extrabold text-amber-900 text-sm">
                Identity Verification & Profile Completion Required
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Buyers must complete profile details and verify Aadhaar, PAN, or Driver's License via OTP before joining or launching group orders.
                {completeness.missingFields.length > 0 && (
                  <span className="font-semibold block mt-1">
                    Missing: {completeness.missingFields.join(', ')}
                  </span>
                )}
              </p>
            </div>
          </div>
          <Link
            to={profileLink}
            className="shrink-0 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <IdentificationIcon className="w-4 h-4" />
            Verify Profile Now
          </Link>
        </div>
      )}

      {/* Pools Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <span>Active Neighborhood Pools</span>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
              {pools.length} Available
            </span>
          </h2>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl p-6 border border-slate-200 animate-pulse space-y-4">
                <div className="h-40 bg-slate-200 rounded-xl" />
                <div className="h-4 bg-slate-200 rounded w-2/3" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : pools.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-4">
            <div className="text-5xl">🌾</div>
            <h3 className="text-lg font-bold text-slate-800">No Active Pools in Your Area</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Be the first consumer in your neighborhood to initiate a 1km collective group order!
            </p>
            <button
              onClick={() => {
                if (!completeness.isComplete) {
                  setShowVerificationModal(true);
                  return;
                }
                setShowCreateModal(true);
              }}
              className="inline-flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-700 transition cursor-pointer"
            >
              <PlusIcon className="w-4 h-4" />
              Create Pool
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pools.map((pool) => {
              const current = Number(pool.currentQty) || 0;
              const target = Number(pool.targetQty) || 100;
              const progress = Math.min(Math.round((current / target) * 100), 100);
              const discountPercent = Math.round(((pool.basePrice - pool.targetPrice) / pool.basePrice) * 100);

              return (
                <div
                  key={pool.id}
                  className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-500 transition-all duration-200 overflow-hidden shadow-xs hover:shadow-lg flex flex-col justify-between"
                >
                  <div>
                    {/* Image / Header */}
                    <div className="h-44 relative overflow-hidden bg-slate-100">
                      <img
                        src={getProduceImageUrl(pool.cropName, pool.category)}
                        alt={pool.cropName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-full text-xs font-bold text-emerald-800 shadow-xs flex items-center gap-1">
                        <SparklesIcon className="w-3.5 h-3.5 text-emerald-600" />
                        <span>{discountPercent}% Cheaper</span>
                      </div>
                      <div className="absolute top-3 right-3 bg-emerald-600 text-white px-2.5 py-1 rounded-full text-xs font-black shadow-xs">
                        {pool.status === 'TARGET_REACHED' ? 'TARGET REACHED' : `${progress}% Funded`}
                      </div>
                    </div>

                    <div className="p-5 space-y-4">
                      {/* Title & Hub */}
                      <div>
                        <div className="flex justify-between items-start">
                          <h3 className="text-lg font-black text-slate-900">{pool.cropName}</h3>
                          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                            {pool.category}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                          <MapPinIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          <span className="font-semibold text-slate-700">Central Hub:</span> {pool.deliveryHub || '1km Neighborhood Center'}
                        </p>
                      </div>

                      {/* Pricing Comparison */}
                      <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-xl p-3 flex items-center justify-between">
                        <div>
                          <span className="text-[11px] text-slate-500 block">Retail Mandi Price</span>
                          <span className="text-sm font-semibold text-slate-400 line-through">
                            ₹{pool.basePrice}/kg
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-emerald-700 font-bold block flex items-center justify-end gap-1">
                            <ArrowTrendingDownIcon className="w-3 h-3" />
                            Group Direct Price
                          </span>
                          <span className="text-xl font-black text-emerald-700">
                            ₹{pool.targetPrice}
                            <span className="text-xs font-semibold text-emerald-900">/kg</span>
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-slate-700">
                          <span>{current} kg pledged</span>
                          <span>Goal: {target} kg</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              progress >= 100 ? 'bg-emerald-600' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <p className="text-[11px] text-slate-500 flex items-center justify-between">
                          <span>{pool.members?.length || 1} neighbors pledged</span>
                          <span className="text-emerald-700 font-semibold">{target - current > 0 ? `${target - current} kg needed` : 'Order locked!'}</span>
                        </p>
                      </div>

                      {/* One Consolidated Delivery Fee distributed equally */}
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-emerald-950">
                          <span className="flex items-center gap-1.5">
                            <span>🚚</span> One Bulk Hub Delivery
                          </span>
                          <span>₹{pool.deliveryFee || 50} Fixed Fee</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-600">
                          <span>Split among {pool.members?.length || 1} buyers:</span>
                          <span className="font-extrabold text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-200">
                            ₹{Math.round((pool.deliveryFee || 50) / Math.max(1, pool.members?.length || 1))}/person
                          </span>
                        </div>
                      </div>

                      {/* Farmer info */}
                      {pool.farmer ? (
                        <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                          <span className="text-slate-500">Supplied directly by:</span>
                          <span className="font-bold text-slate-800">🧑‍🌾 {pool.farmer.name} ({pool.farmer.location || 'Local Farm'})</span>
                        </div>
                      ) : (
                        <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
                          <span className="text-slate-500">Produce Sourcing:</span>
                          <span className="font-semibold text-emerald-700">🌱 Direct from West Godavari Grower</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Pledge Action Button */}
                  <div className="p-5 pt-0">
                    <button
                      onClick={() => {
                        if (!completeness.isComplete) {
                          setShowVerificationModal(true);
                          return;
                        }
                        setSelectedPool(pool);
                        setPledgeQty(5);
                      }}
                      className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm transition shadow-xs flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <UserGroupIcon className="w-4 h-4" />
                      Pledge & Join Pool
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Join Pool Modal */}
      {selectedPool && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Pledge to Community Pool</h3>
                <p className="text-xs text-slate-500">{selectedPool.cropName} Direct Harvest</p>
              </div>
              <button
                onClick={() => setSelectedPool(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleJoinPool} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Quantity You Want (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedPool.targetQty}
                  value={pledgeQty}
                  onChange={(e) => setPledgeQty(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 font-bold text-slate-800"
                  required
                />
                <span className="text-xs text-slate-400 mt-1 block">
                  Collective price: ₹{selectedPool.targetPrice}/kg (vs ₹{selectedPool.basePrice}/kg standard)
                </span>
              </div>

              {/* Pricing breakdown including shared delivery fee */}
              <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3 text-xs text-emerald-950 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-600">Produce Subtotal ({pledgeQty} kg × ₹{selectedPool.targetPrice}):</span>
                  <span className="font-bold text-slate-800">₹{Math.round(pledgeQty * selectedPool.targetPrice)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">Your Share of Hub Delivery:</span>
                  <span className="font-bold text-emerald-800">
                    + ₹{Math.round((selectedPool.deliveryFee || 50) / ((selectedPool.members?.length || 1) + 1))}
                    <span className="text-[10px] font-normal text-slate-500 ml-1">
                      (₹{selectedPool.deliveryFee || 50} split between {(selectedPool.members?.length || 1) + 1} buyers)
                    </span>
                  </span>
                </div>
                <div className="border-t border-emerald-200/80 pt-1.5 flex justify-between font-black text-sm text-emerald-900">
                  <span>Total Payable:</span>
                  <span className="text-base">
                    ₹{Math.round(pledgeQty * selectedPool.targetPrice + ((selectedPool.deliveryFee || 50) / ((selectedPool.members?.length || 1) + 1)))}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-emerald-700 font-semibold pt-0.5">
                  <span>Retail Savings:</span>
                  <span>₹{Math.round(pledgeQty * (selectedPool.basePrice - selectedPool.targetPrice))} cheaper than individual buying</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2">
                <MapPinIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  <strong>Pickup location:</strong> {selectedPool.deliveryHub || '1km Neighborhood Center'}. When the pool completes, all orders are delivered to this central spot for collective zero-cost pickup!
                </span>
              </div>

              <div className="pt-2 flex gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedPool(null)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pledging}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {pledging ? 'Confirming...' : 'Confirm Pledge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Pool Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">Start 1km Community Pool</h3>
                <p className="text-xs text-slate-500">Aggregate local demand with nearby residents</p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreatePool} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Crop / Produce Name
                </label>
                <input
                  type="text"
                  list="pool-crop-options"
                  placeholder="Select from farmer produce (e.g. Tomato, Cucumber, Potato)"
                  value={newCrop}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewCrop(val);
                    const matched = availableProduceOptions.find(o => o.value.toLowerCase() === val.toLowerCase());
                    if (matched) {
                      setNewCategory(matched.category || 'Vegetables');
                      if (matched.pricePerKg) {
                        setNewTargetPrice(Math.round(matched.pricePerKg));
                        setNewBasePrice(Math.round(matched.pricePerKg * 1.3));
                      }
                    }
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                  required
                />
                <datalist id="pool-crop-options">
                  {availableProduceOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label || opt.value}
                    </option>
                  ))}
                </datalist>
                {availableProduceOptions.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400">Farmers Produce:</span>
                    {availableProduceOptions.slice(0, 6).map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setNewCrop(opt.value);
                          setNewCategory(opt.category || 'Vegetables');
                          if (opt.pricePerKg) {
                            setNewTargetPrice(Math.round(opt.pricePerKg));
                            setNewBasePrice(Math.round(opt.pricePerKg * 1.3));
                          }
                        }}
                        className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition cursor-pointer ${
                          newCrop.toLowerCase() === opt.value.toLowerCase()
                            ? 'bg-emerald-600 text-white border-emerald-700 font-bold'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                        }`}
                      >
                        {opt.value}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                  >
                    <option value="Vegetables">Vegetables</option>
                    <option value="Fruits">Fruits</option>
                    <option value="Grains">Grains</option>
                    <option value="Spices">Spices</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Target Total (kg)
                  </label>
                  <input
                    type="number"
                    value={newTargetQty}
                    onChange={(e) => setNewTargetQty(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Retail Price (₹/kg)
                  </label>
                  <input
                    type="number"
                    value={newBasePrice}
                    onChange={(e) => setNewBasePrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Target Direct Price (₹/kg)
                  </label>
                  <input
                    type="number"
                    value={newTargetPrice}
                    onChange={(e) => setNewTargetPrice(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Your Initial Pledge (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  value={newInitialQty}
                  onChange={(e) => setNewInitialQty(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Central Neighborhood 1km Hub Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bhimavaram Mavullamma Temple Community Hub"
                  value={newDeliveryHub}
                  onChange={(e) => setNewDeliveryHub(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm"
                />
                <span className="text-xs text-slate-400 mt-1 block">
                  All neighbors will pick up fresh crates at this common 1km spot.
                </span>
              </div>

              <div className="pt-3 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-700 hover:bg-slate-50 text-sm cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition disabled:opacity-50 cursor-pointer"
                >
                  {creating ? 'Launching Pool...' : 'Launch Pool'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Profile Verification Modal */}
      {showVerificationModal && (
        <Modal
          isOpen={showVerificationModal}
          onClose={() => setShowVerificationModal(false)}
          title="Profile & ID Verification Required"
        >
          <div className="p-4 space-y-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto sm:mx-0">
              <ShieldExclamationIcon className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-base font-bold text-slate-900">
                Action Blocked: Incomplete Profile or Unverified ID
              </h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                As per trade regulations and platform security protocols, all buyers must fill in all required profile details and complete one Government ID verification (Aadhaar card, PAN card, or Driver's license) via OTP before joining or launching group buying pools.
              </p>
              {completeness.missingFields.length > 0 && (
                <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 text-left">
                  <span className="text-xs font-bold text-amber-900 block mb-1">Required Steps Remaining:</span>
                  <ul className="text-xs text-amber-800 list-disc list-inside space-y-0.5">
                    {completeness.missingFields.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowVerificationModal(false)}
                className="w-full sm:w-auto px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <Link
                to={profileLink}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <IdentificationIcon className="w-4 h-4" />
                Go to Profile & Verify
              </Link>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
