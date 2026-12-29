import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getOrders, updateOrderStatus, getGroupOrders } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import { getProfileCompleteness } from '../../utils/verificationHelper';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  ShoppingBagIcon,
  ClockIcon,
  MapPinIcon,
  TruckIcon,
  PhoneIcon,
  CheckIcon,
  CheckCircleIcon,
  UserGroupIcon,
  SparklesIcon,
  ShieldExclamationIcon,
  IdentificationIcon,
} from '@heroicons/react/24/outline';

const formatDateTime = (dateStr) => {
  if (!dateStr) return 'Recently';
  try {
    const formatted = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr;
    const d = new Date(formatted);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (e) {
    return dateStr;
  }
};

/**
 * FarmerOrders Page
 * Touch-friendly order management for farmers to accept, reject, and prepare produce pickups.
 */
export default function FarmerOrders() {
  const { user } = useAuth();
  const [ordersList, setOrdersList] = useState([]);
  const [groupPools, setGroupPools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Scope: 'all_consumers' | 'my_produce' | 'community_pools'
  const [orderScope, setOrderScope] = useState('all_consumers');

  // Status Tabs: 'all' | 'active' | 'completed' | 'cancelled'
  const [activeTab, setActiveTab] = useState('all');

  // Order Details Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Requirement 2: Profile completeness & verification enforcement
  const completeness = getProfileCompleteness(user, 'farmer');
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      // 1. Fetch all consumer orders so the farmer can view all orders placed
      const res = await getOrders({});
      if (res.success && res.data) {
        setOrdersList(res.data);
      } else {
        setError(res.error || 'Failed to fetch orders');
      }

      // 2. Fetch community group buying pools
      try {
        const poolRes = await getGroupOrders();
        if (poolRes && poolRes.data) {
          setGroupPools(poolRes.data);
        }
      } catch (poolErr) {
        console.warn('Could not load group pools:', poolErr.message);
      }
    } catch (err) {
      setError(err.message || 'Error loading orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const currentFarmerId = user?.farmerId || (user?.email?.includes('ravi') ? 'F001' : user?.id);

  // Filter orders by scope first
  const scopeFilteredOrders = ordersList.filter((order) => {
    if (orderScope === 'my_produce') {
      const fId = String(currentFarmerId).toLowerCase();
      const directFarmerMatch = order.farmerId && (String(order.farmerId).toLowerCase() === fId || String(order.userId).toLowerCase() === fId);
      const itemFarmerMatch = (order.items || []).some(
        (i) => i.farmerId && String(i.farmerId).toLowerCase() === fId
      );
      return directFarmerMatch || itemFarmerMatch;
    }
    // 'all_consumers' shows all consumer orders
    return true;
  });

  // Tab filtering by status
  const filteredOrders = scopeFilteredOrders.filter((order) => {
    const st = (order.status || '').toLowerCase();
    if (activeTab === 'active') {
      return ['placed', 'confirmed', 'farmers matched', 'in transit', 'out for delivery', 'pickup in progress', 'route optimized'].includes(st);
    }
    if (activeTab === 'completed') {
      return ['delivered', 'completed'].includes(st);
    }
    if (activeTab === 'cancelled') {
      return ['cancelled', 'rejected'].includes(st);
    }
    return true;
  });

  const handleUpdateStatus = async (orderId, newStatus) => {
    // Requirement 2: Block accepting or confirming orders if farmer profile is incomplete / unverified
    if ((newStatus === 'Confirmed' || newStatus === 'Farmers Matched') && !completeness.isComplete) {
      setShowVerificationModal(true);
      showToast('⚠️ Complete and verify your Government ID before accepting or processing orders.');
      return;
    }

    try {
      const res = await updateOrderStatus(orderId, newStatus);
      if (res.success) {
        setOrdersList((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
        }
        showToast(`Order #${orderId} marked as ${newStatus}`);
      } else {
        showToast(res.error || 'Failed to update order status');
      }
    } catch (err) {
      console.error('Failed to update status:', err);
      showToast(err.response?.data?.error || 'Failed to update order status');
    }
  };

  const handleMarkAsDelivered = async (orderId) => {
    try {
      const res = await updateOrderStatus(orderId, 'Delivered');
      if (res.success) {
        const now = new Date().toISOString().replace('T', ' ').slice(0, 16);
        setOrdersList((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: 'Delivered',
                  paymentStatus: 'Paid',
                  updatedAt: now,
                  timeline: [
                    ...(o.timeline || []),
                    {
                      status: 'Delivered',
                      timestamp: now,
                      description: 'Produce successfully delivered to consumer',
                    },
                  ],
                }
              : o
          )
        );
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder((prev) => ({
            ...prev,
            status: 'Delivered',
            paymentStatus: 'Paid',
            updatedAt: now,
            timeline: [
              ...(prev.timeline || []),
              {
                status: 'Delivered',
                timestamp: now,
                description: 'Produce successfully delivered to consumer',
              },
            ],
          }));
        }
        showToast('✅ Order marked as delivered! Payment will be released shortly.');
      } else {
        showToast(res.error || 'Failed to update order status');
      }
    } catch (err) {
      console.error('Failed to mark order as delivered:', err);
      showToast('Error marking order as delivered');
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3000);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-sm font-semibold animate-slide-up">
          <span>📦</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span>My Orders</span>
            <span className="text-2xl">📦</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Accept buyer bookings, prepare produce crates, and track collection vehicles
          </p>
        </div>

        {/* Status Counts Summary */}
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-bold">
            {ordersList.filter((o) => ['placed', 'confirmed'].includes((o.status || '').toLowerCase())).length} Action Needed
          </span>
          <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
            {ordersList.filter((o) => ['delivered', 'completed'].includes((o.status || '').toLowerCase())).length} Delivered
          </span>
        </div>
      </div>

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
                Farmers must complete profile details and verify Aadhaar, PAN, or Driver's License via OTP before accepting orders or dispatching produce.
                {completeness.missingFields.length > 0 && (
                  <span className="font-semibold block mt-1">
                    Missing: {completeness.missingFields.join(', ')}
                  </span>
                )}
              </p>
            </div>
          </div>
          <Link
            to="/farmer/profile"
            className="shrink-0 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <IdentificationIcon className="w-4 h-4" />
            Verify Profile Now
          </Link>
        </div>
      )}

      {/* Scope Selector: All Consumers vs My Harvest vs Community Pools */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100/80 rounded-2xl border border-slate-200">
        <button
          type="button"
          onClick={() => setOrderScope('all_consumers')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            orderScope === 'all_consumers'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShoppingBagIcon className="w-4 h-4 text-emerald-600" />
          <span>All Consumer Orders</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
            {ordersList.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOrderScope('my_produce')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            orderScope === 'my_produce'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <span>🌾 My Harvest Orders</span>
          <span className="px-2 py-0.5 rounded-full bg-farm-100 text-farm-800 text-xs font-black">
            {ordersList.filter((o) => {
              const fId = String(currentFarmerId).toLowerCase();
              return (o.farmerId && (String(o.farmerId).toLowerCase() === fId || String(o.userId).toLowerCase() === fId)) ||
                (o.items || []).some((i) => i.farmerId && String(i.farmerId).toLowerCase() === fId);
            }).length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setOrderScope('community_pools')}
          className={`flex-1 sm:flex-initial px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            orderScope === 'community_pools'
              ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <UserGroupIcon className="w-4 h-4 text-teal-600" />
          <span>Community Pools (Bulk Pickup)</span>
          <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-xs font-black">
            {groupPools.length}
          </span>
        </button>
      </div>

      {/* Filter Tabs (Only shown when not in Community Pools) */}
      {orderScope !== 'community_pools' && (
        <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
          {[
            { id: 'all', label: 'All Orders' },
            { id: 'active', label: 'Active & In-Progress' },
            { id: 'completed', label: 'Completed' },
            { id: 'cancelled', label: 'Cancelled' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-farm-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Loading state */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Loading farm orders..." />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700">
          <p className="font-semibold">{error}</p>
          <button
            onClick={fetchOrders}
            className="mt-3 text-xs font-bold underline cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : orderScope === 'community_pools' ? (
        /* Community Pools List (Requirement 4) */
        groupPools.length === 0 ? (
          <EmptyState
            icon={<UserGroupIcon className="w-8 h-8 text-slate-400" />}
            title="No Community Pools Active"
            description="Neighborhood 1km group buying pools created by consumers will appear here for bulk harvest fulfillment."
          />
        ) : (
          <div className="space-y-4">
            {groupPools.map((pool) => {
              const current = Number(pool.currentQty) || 0;
              const target = Number(pool.targetQty) || 50;
              const membersCount = Math.max(1, pool.members?.length || 1);
              const totalDeliveryFee = pool.deliveryFee || 50.0;
              const deliveryPerMember = Math.round(totalDeliveryFee / membersCount);
              const pricePerKg = Number(pool.targetPrice) || Number(pool.basePrice) || 30;
              const totalPayout = Math.round(current * pricePerKg + totalDeliveryFee);
              const isTargetReached = current >= target || pool.status === 'TARGET_REACHED';

              return (
                <div
                  key={pool.id}
                  className="bg-white rounded-2xl border border-teal-200/80 shadow-sm hover:shadow-md transition-all p-5 sm:p-6"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-black text-teal-950 text-base">
                          POOL #{pool.id.slice(0, 8)}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                            isTargetReached
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-teal-100 text-teal-800 border border-teal-300'
                          }`}
                        >
                          {isTargetReached ? '🎯 Target Reached - Ready to Harvest' : `🌱 Active Pooling (${current}/${target} kg)`}
                        </span>
                        <span className="text-xs text-slate-400">•</span>
                        <span className="text-xs font-semibold text-slate-500">
                          {pool.category || 'Vegetables'}
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-slate-900">
                        {pool.cropName} (Bulk Order)
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                        <div className="flex items-center gap-1.5">
                          <ShoppingBagIcon className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>Pledged by Buyers: <strong className="text-slate-900">{current} kg</strong> of {target} kg goal</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <UserGroupIcon className="w-4 h-4 text-teal-600 shrink-0" />
                          <span>Community Members: <strong className="text-slate-900">{membersCount} households</strong></span>
                        </div>
                        <div className="flex items-start gap-1.5 sm:col-span-2">
                          <MapPinIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <span>
                            Central 1km Delivery Hub: <strong className="text-slate-900">{pool.deliveryHub || 'Bhimavaram Community Center'}</strong>
                          </span>
                        </div>
                      </div>

                      {/* One Consolidated Delivery Fee Highlight */}
                      <div className="p-3 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <TruckIcon className="w-4 h-4 text-emerald-700 shrink-0" />
                          <span className="font-semibold text-emerald-950">
                            Single Bulk Delivery to Hub: <strong>₹{totalDeliveryFee} Fixed Fee</strong>
                          </span>
                        </div>
                        <span className="text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                          Distributed as ₹{deliveryPerMember}/member among {membersCount} buyers
                        </span>
                      </div>
                    </div>

                    {/* Payout & Action */}
                    <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                      <div className="text-left lg:text-right">
                        <span className="text-xs text-slate-400 uppercase font-semibold block">
                          Total Bulk Harvest Payout
                        </span>
                        <span className="text-2xl font-black text-emerald-700">
                          {formatCurrency(totalPayout)}
                        </span>
                        <span className="text-[11px] text-slate-500 block">
                          ₹{pricePerKg}/kg × {current} kg + ₹{totalDeliveryFee} delivery
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (!completeness.isComplete) {
                            setShowVerificationModal(true);
                            showToast('⚠️ Complete profile and verify your ID before accepting bulk orders.');
                            return;
                          }
                          showToast(`Bulk order for ${pool.cropName} accepted! Prepare 1 single delivery of ${current} kg to ${pool.deliveryHub || 'the 1km Community Hub'}.`);
                        }}
                        className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <CheckIcon className="w-4 h-4" />
                        Accept & Dispatch Bulk Delivery
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBagIcon className="w-8 h-8 text-slate-400" />}
          title="No Orders Found"
          description={
            activeTab === 'all'
              ? 'New orders from Bhimavaram buyers will appear here automatically.'
              : `There are currently no orders under "${activeTab}".`
          }
          actionLabel={activeTab !== 'all' ? 'View All Orders' : undefined}
          onAction={() => setActiveTab('all')}
        />
      ) : (
        /* Orders List */
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isPending = (order.status || '').toLowerCase() === 'placed';
            const isConfirmed = (order.status || '').toLowerCase() === 'confirmed';
            const isDelivered = (order.status || '').toLowerCase() === 'delivered';
            const canMarkDelivered = ['out for delivery', 'pickup in progress', 'in transit'].includes(
              (order.status || '').toLowerCase().trim()
            );

            const deliveredTimeline = (order.timeline || []).find(
              (t) => (t.status || '').toLowerCase().trim() === 'delivered'
            );
            const deliveryDate = deliveredTimeline?.timestamp
              ? formatDateTime(deliveredTimeline.timestamp)
              : formatDateTime(order.updatedAt || order.createdAt);

            const isMyOrder = order.farmerId && (String(order.farmerId).toLowerCase() === String(currentFarmerId).toLowerCase());

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all p-5 sm:p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left info */}
                  <div
                    onClick={() => setSelectedOrder(order)}
                    className="flex-1 cursor-pointer group"
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="font-black text-slate-900 text-base group-hover:text-farm-700 transition-colors">
                        #{order.id}
                      </span>
                      <StatusBadge status={order.status} />
                      {isMyOrder ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold border border-emerald-300">
                          🧑‍🌾 Your Harvest Order
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-medium border border-slate-200">
                          🧑‍🌾 Grower: {order.farmerName || 'West Godavari Farmer'}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-semibold text-slate-500">
                        {formatDateTime(order.createdAt)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-800">
                      {order.buyerName}
                    </h3>
                    
                    {/* Items List with farmer markers */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {(order.items || []).map((item, idx) => {
                        const isMyItem = item.farmerId && String(item.farmerId).toLowerCase() === String(currentFarmerId).toLowerCase();
                        return (
                          <span
                            key={idx}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border ${
                              isMyItem
                                ? 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            <span>🌾 {item.qtyKg || item.quantity || 1} kg {item.productName || item.name}</span>
                            {isMyItem && (
                              <span className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.2 rounded font-extrabold">
                                Your Produce
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 text-xs text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <ClockIcon className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>Ordered on: <strong className="text-slate-800">{formatDateTime(order.createdAt)}</strong></span>
                      </div>
                      {order.buyerAddress && (
                        <div className="flex items-start gap-1.5">
                          <MapPinIcon className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          <span className="truncate">Delivery to: <strong className="text-slate-800">{order.buyerAddress}</strong></span>
                        </div>
                      )}
                      <div className="flex items-center gap-1.5">
                        <ClockIcon className="w-4 h-4 text-slate-400 shrink-0" />
                        <span>Slot: <strong>{order.deliverySlot || 'Morning 07:00 AM - 10:00 AM'}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPinIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span className="truncate">Collection Point: <strong>{order.collectionPoint || 'Bhimavaram Central Agri Hub'}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Total Price & Actions */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left lg:text-right">
                      <span className="text-xs text-slate-400 uppercase font-semibold block">
                        Payout Amount
                      </span>
                      <span className="text-2xl font-black text-slate-900">
                        {formatCurrency(order.totalAmount)}
                      </span>
                      <span className="text-[11px] text-emerald-700 font-bold block">
                        {order.paymentStatus || 'UPI Paid'}
                      </span>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                      {isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(order.id, 'Confirmed')}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <CheckIcon className="w-4 h-4" />
                            Accept Order
                          </button>
                          <button
                            type="button"
                            onClick={() => handleUpdateStatus(order.id, 'Cancelled')}
                            className="px-3 py-2.5 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 font-semibold text-xs transition-colors cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      )}

                      {isConfirmed && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(order.id, 'Farmers Matched')}
                          className="px-4 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <TruckIcon className="w-4 h-4" />
                          Mark Ready for Van
                        </button>
                      )}

                      {canMarkDelivered && (
                        <button
                          type="button"
                          onClick={() => handleMarkAsDelivered(order.id)}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <CheckCircleIcon className="w-4 h-4" />
                          Mark as Delivered
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                </div>

                {/* Delivered Status Banner */}
                {isDelivered && (
                  <div className="mt-4 p-4 rounded-2xl bg-gradient-to-r from-emerald-50 to-green-50 border-2 border-emerald-300 shadow-2xs space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">✅</span>
                        <span className="font-extrabold text-sm text-emerald-950">Delivered</span>
                      </div>
                      <span className="text-xs font-semibold text-emerald-800">
                        Order delivered to <strong className="text-emerald-950">{order.buyerName}</strong> on {deliveryDate}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-emerald-200/80 text-xs">
                      <div className="font-semibold text-emerald-900">
                        Payment: <strong className="text-emerald-950">₹{order.totalAmount}</strong> -{' '}
                        <span className="font-bold text-emerald-800">{order.paymentStatus || 'Paid'}</span>
                      </div>

                      {(order.paymentStatus || 'Paid').toLowerCase() === 'paid' && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-200/70 border border-emerald-300 text-emerald-950 font-bold text-xs shadow-2xs">
                          💰 Payment released to your account
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Order Details Modal */}
      {selectedOrder && (
        <Modal
          isOpen={Boolean(selectedOrder)}
          onClose={() => setSelectedOrder(null)}
          title={`Order Details #${selectedOrder.id}`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>

              <div className="flex items-center gap-2">
                {(selectedOrder.status || '').toLowerCase() === 'placed' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Confirmed')}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                  >
                    Accept Order
                  </button>
                )}
                {(selectedOrder.status || '').toLowerCase() === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(selectedOrder.id, 'Farmers Matched')}
                    className="px-4 py-2 rounded-xl bg-farm-600 text-white text-xs font-bold hover:bg-farm-700 cursor-pointer"
                  >
                    Mark Ready for Van
                  </button>
                )}
                {['out for delivery', 'pickup in progress', 'in transit'].includes(
                  (selectedOrder.status || '').toLowerCase().trim()
                ) && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsDelivered(selectedOrder.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 cursor-pointer flex items-center gap-1.5"
                  >
                    <CheckCircleIcon className="w-4 h-4" />
                    Mark as Delivered
                  </button>
                )}
              </div>
            </div>
          }
        >
          <div className="space-y-4 py-2 text-sm text-slate-700">
            {/* Buyer & Status header */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-base">
                  {selectedOrder.buyerName}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <ClockIcon className="w-3.5 h-3.5" />
                  Ordered on: <strong className="text-slate-700">{formatDateTime(selectedOrder.createdAt)}</strong>
                </p>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <PhoneIcon className="w-3.5 h-3.5" />
                  {selectedOrder.buyerPhone || '+91 98490 87654'}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5" />
                  Delivery to: <strong className="text-slate-700">{selectedOrder.buyerAddress || 'Bhimavaram'}</strong>
                </p>
              </div>
              <StatusBadge status={selectedOrder.status} size="md" />
            </div>

            {/* Items Breakdown Table */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                Ordered Produce
              </span>
              <div className="bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-100/80 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">Item</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Rate</th>
                      <th className="p-2.5 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/60">
                    {(selectedOrder.items || []).map((item, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-bold text-slate-800">
                          {item.productName || item.name}
                        </td>
                        <td className="p-2.5 text-center">
                          {item.qtyKg || item.quantity} kg
                        </td>
                        <td className="p-2.5 text-right">
                          ₹{item.pricePerKg}
                        </td>
                        <td className="p-2.5 text-right font-bold text-slate-900">
                          ₹{(item.qtyKg || item.quantity) * item.pricePerKg}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-white border-t border-slate-200 font-bold text-sm">
                    <tr>
                      <td colSpan="3" className="p-3 text-right">Total Payout:</td>
                      <td className="p-3 text-right text-farm-700 font-black">
                        {formatCurrency(selectedOrder.totalAmount)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Logistics Timeline */}
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                Logistics & Verification Timeline
              </span>
              <div className="space-y-2 border-l-2 border-farm-300 pl-3 ml-2 text-xs">
                {(selectedOrder.timeline || [
                  { status: 'Placed', timestamp: 'Morning', description: 'Order booked by consumer' },
                  { status: selectedOrder.status, timestamp: 'Current', description: 'Current milestone' },
                ]).map((step, idx) => (
                  <div key={idx} className="relative">
                    <span className="absolute -left-[19px] top-1 w-2.5 h-2.5 rounded-full bg-farm-600 ring-2 ring-white" />
                    <span className="font-bold text-slate-800">{step.status}</span>
                    <span className="text-slate-400 ml-2">({step.timestamp})</span>
                    <p className="text-slate-500">{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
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
                As per platform guidelines and trade security requirements, farmers must completely fill their profile details and verify their Government ID (Aadhaar, PAN, or Driver's License) via OTP before accepting or processing customer orders.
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
                Close
              </button>
              <Link
                to="/farmer/profile"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white text-xs font-bold shadow-sm transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5"
              >
                <IdentificationIcon className="w-4 h-4" />
                Go to Farmer Profile
              </Link>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
