import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api, { submitFeedback } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import {
  TruckIcon,
  ArrowPathIcon,
  CalendarDaysIcon,
  MapPinIcon,
  ShoppingBagIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

function StarRatingPicker({ rating = 5, onChange, size = 'normal', label = '' }) {
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs font-semibold text-slate-700 w-20 shrink-0">{label}:</span>}
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={`cursor-pointer transition-transform hover:scale-125 select-none focus:outline-none ${
              size === 'large' ? 'text-2xl sm:text-3xl' : 'text-sm sm:text-base'
            }`}
            title={`${star} star${star > 1 ? 's' : ''}`}
            aria-label={`${label ? `${label} ` : ''}${star} stars`}
          >
            {star <= rating ? '⭐' : '☆'}
          </button>
        ))}
      </div>
      <span className="text-xs font-bold text-slate-500">
        {rating}/5
      </span>
    </div>
  );
}

const ACTIVE_STATUSES = [
  'placed',
  'confirmed',
  'farmers matched',
  'route optimized',
  'pickup in progress',
  'out for delivery',
  'in transit',
  'processing',
];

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

const getPaymentIcon = (method) => {
  const m = (method || '').toLowerCase();
  if (m.includes('upi') || m.includes('gpay') || m.includes('phonepe')) return '📱';
  if (m.includes('card') || m.includes('debit') || m.includes('credit')) return '💳';
  if (m.includes('cod') || m.includes('cash')) return '💵';
  if (m.includes('net') || m.includes('bank')) return '🏦';
  return '💳';
};

export default function ConsumerOrders() {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const [reorderNotification, setReorderNotification] = useState(null);

  // Feedback form states for unreviewed delivered orders
  const [reviewedOrderIds, setReviewedOrderIds] = useState([]);
  const [feedbackForms, setFeedbackForms] = useState({});
  const [submittingFeedbackId, setSubmittingFeedbackId] = useState(null);
  const [feedbackSuccessMsg, setFeedbackSuccessMsg] = useState('');

  const getOrderFeedback = (orderId) => {
    return (
      feedbackForms[orderId] || {
        rating: 5,
        qualityRating: 5,
        freshnessRating: 5,
        deliveryRating: 5,
        comment: '',
      }
    );
  };

  const handleFeedbackChange = (orderId, field, val) => {
    setFeedbackForms((prev) => ({
      ...prev,
      [orderId]: {
        ...getOrderFeedback(orderId),
        [field]: val,
      },
    }));
  };

  const unreviewedDeliveredOrders = useMemo(() => {
    return orders.filter((order) => {
      const isDelivered = (order.status || '').toLowerCase().trim() === 'delivered';
      return isDelivered && !reviewedOrderIds.includes(order.id);
    });
  }, [orders, reviewedOrderIds]);

  const handleFeedbackSubmit = async (order) => {
    const currentForm = getOrderFeedback(order.id);
    setSubmittingFeedbackId(order.id);

    try {
      const productNames =
        order.items?.map((item) => item.productName).join(', ') || 'Fresh Produce';

      const payload = {
        orderId: order.id,
        farmerId: order.farmerId || 'F001',
        farmerName: order.farmerName || 'Ravi Kumar',
        buyerName: user?.name || order.buyerName || 'Priya Sharma',
        buyerType: 'consumer',
        productName: productNames,
        rating: currentForm.rating,
        comment:
          currentForm.comment ||
          'Very fresh produce! Excellent quality directly from local Godavari farms.',
        qualityRating: currentForm.qualityRating,
        freshnessRating: currentForm.freshnessRating,
        deliveryRating: currentForm.deliveryRating,
      };

      const res = await submitFeedback(payload);
      if (res.success) {
        setReviewedOrderIds((prev) => [...prev, order.id]);
        setFeedbackSuccessMsg(
          `Thank you! Review for Order #${order.id} (${order.farmerName || 'Farmer'}) submitted successfully.`
        );
        setTimeout(() => {
          setFeedbackSuccessMsg('');
        }, 5000);
      }
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    } finally {
      setSubmittingFeedbackId(null);
    }
  };

  useEffect(() => {
    let isMounted = true;
    async function loadOrders() {
      setLoading(true);
      try {
        const res = await api.getOrders();
        if (isMounted && res?.data) {
          // Filter consumer orders (or orders for current user if applicable)
          const consumerList = res.data.filter((o) => o.type === 'consumer' || !o.type);
          setOrders(consumerList);
        }
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadOrders();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'Active') {
      return orders.filter((o) =>
        ACTIVE_STATUSES.includes((o.status || '').toLowerCase().trim())
      );
    }
    if (activeTab === 'Delivered') {
      return orders.filter(
        (o) => (o.status || '').toLowerCase().trim() === 'delivered'
      );
    }
    return orders;
  }, [orders, activeTab]);

  const handleReorder = (order) => {
    if (!order.items || order.items.length === 0) return;
    order.items.forEach((item) => {
      addItem(
        {
          id: item.productId,
          name: item.productName,
          pricePerKg: item.pricePerKg,
          farmerId: order.farmerId,
          farmerName: order.farmerName,
          farmerVillage: 'Bhimavaram',
          distanceKm: 3.5,
          image: '🥬',
        },
        item.qtyKg || 1
      );
    });

    setReorderNotification(`Items from order #${order.id} added to cart!`);
    setTimeout(() => {
      setReorderNotification(null);
    }, 3000);
  };

  const counts = {
    all: orders.length,
    active: orders.filter((o) =>
      ACTIVE_STATUSES.includes((o.status || '').toLowerCase().trim())
    ).length,
    delivered: orders.filter(
      (o) => (o.status || '').toLowerCase().trim() === 'delivered'
    ).length,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Toast Notification */}
      {reorderNotification && (
        <div className="fixed bottom-20 right-4 sm:bottom-6 sm:right-6 z-50 bg-emerald-700 text-white text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 animate-slide-up">
          <CheckCircleIcon className="h-5 w-5 text-emerald-200" />
          <span>{reorderNotification}</span>
          <Link
            to="/cart"
            className="underline text-emerald-100 hover:text-white font-bold ml-1"
          >
            View Cart →
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            My Orders 📦
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {user?.name ? `${user.name}'s farm-fresh deliveries in West Godavari` : 'Track deliveries in real-time or reorder your favorites from Godavari farmers'}
          </p>
        </div>

        <Link
          to="/home"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition-colors self-start sm:self-auto"
        >
          <ShoppingBagIcon className="h-4 w-4" />
          <span>Order Fresh Produce</span>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-6">
        {[
          { id: 'All', label: 'All Orders', count: counts.all },
          { id: 'Active', label: 'Active', count: counts.active },
          { id: 'Delivered', label: 'Delivered', count: counts.delivered },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 relative transition-colors ${
                isActive
                  ? 'text-emerald-700 border-b-2 border-emerald-600'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Orders List / Loading / Empty State */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse space-y-4 shadow-sm"
            >
              <div className="flex justify-between">
                <div className="h-5 w-32 bg-slate-200 rounded" />
                <div className="h-5 w-20 bg-slate-200 rounded-full" />
              </div>
              <div className="h-4 w-48 bg-slate-100 rounded" />
              <div className="h-12 bg-slate-50 rounded-xl" />
            </div>
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        /* Empty State per tab */
        <EmptyState
          title={
            activeTab === 'Active'
              ? 'No active orders in transit'
              : activeTab === 'Delivered'
              ? 'No delivered orders yet'
              : 'You have not placed any orders yet'
          }
          description={
            activeTab === 'Active'
              ? 'All your past orders have been completed. Craving fresh farm vegetables?'
              : 'Support local farmers in West Godavari with zero middleman commissions.'
          }
          actionLabel="Browse Marketplace 🌾"
          onAction={() => navigate('/home')}
          className="bg-white border border-slate-200 shadow-sm my-6"
        />
      ) : (
        /* Order cards list */
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isActive = ACTIVE_STATUSES.includes(
              (order.status || '').toLowerCase().trim()
            );
            const isDelivered = (order.status || '').toLowerCase().trim() === 'delivered';
            const deliveredEntry = (order.timeline || []).find(
              (t) => (t.status || '').toLowerCase().trim() === 'delivered'
            );
            const deliveryTime = deliveredEntry?.timestamp || order.updatedAt || order.createdAt;

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 hover:border-emerald-200 shadow-sm hover:shadow-md transition-all duration-150 overflow-hidden"
              >
                {/* Card Top Header */}
                <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono font-extrabold text-sm sm:text-base text-slate-900">
                      #{order.id}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <CalendarDaysIcon className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 flex-wrap">
                    {isDelivered ? (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold shadow-2xs">
                        <span>Delivered ✅</span>
                        <span className="text-[11px] font-semibold text-emerald-700">
                          • {formatDateTime(deliveryTime)}
                        </span>
                      </div>
                    ) : (
                      <StatusBadge status={order.status || 'Placed'} size="sm" />
                    )}
                    <span className="text-base sm:text-lg font-extrabold text-emerald-700">
                      ₹{order.totalAmount}
                    </span>
                  </div>
                </div>

                {/* Card Body: Items summary */}
                <div className="p-4 sm:p-5 space-y-3">
                  {order.farmerName && (
                    <div className="text-xs text-slate-500 flex items-center gap-1.5">
                      <span>🧑‍🌾 Farmer:</span>
                      <strong className="text-slate-700">{order.farmerName}</strong>
                    </div>
                  )}

                  {/* Items pills */}
                  <div className="bg-slate-50/80 rounded-xl p-3 border border-slate-100 divide-y divide-slate-100">
                    {order.items &&
                      order.items.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs py-1.5 first:pt-0 last:pb-0"
                        >
                          <span className="text-slate-800 font-medium truncate pr-2">
                            🥬 {item.productName}
                          </span>
                          <div className="text-right shrink-0">
                            <span className="text-slate-500 mr-2">
                              {item.qtyKg} kg × ₹{item.pricePerKg}
                            </span>
                            <span className="font-bold text-slate-800">
                              ₹{Math.round(item.qtyKg * item.pricePerKg)}
                            </span>
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Order Creation Time and Delivery Place Info Rows */}
                  <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <ClockIcon className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>
                        Ordered on: <strong className="text-slate-800 font-semibold">{formatDateTime(order.createdAt)}</strong>
                      </span>
                    </div>

                    {order.buyerAddress && (
                      <div className="flex items-start gap-2">
                        <MapPinIcon className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        <span>
                          Delivery to: <strong className="text-slate-800 font-semibold">{order.buyerAddress}</strong>
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <MapPinIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                      <span>
                        Collection Point: <strong className="text-slate-800 font-semibold">{order.collectionPoint || 'Bhimavaram Central Agri Hub'}</strong>
                      </span>
                    </div>

                    {order.deliverySlot && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <ClockIcon className="h-4 w-4 text-slate-400 shrink-0" />
                        <span>
                          Delivery Slot: <span className="text-slate-700 font-medium">{order.deliverySlot}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Action Buttons & Payment Method */}
                <div className="px-4 sm:px-5 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="text-slate-500 font-medium">Payment:</span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold shadow-2xs">
                      <span>{getPaymentIcon(order.paymentMethod)}</span>
                      <span>{order.paymentMethod || 'COD'}</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md font-bold text-[11px] border ${
                        (order.paymentStatus || '').toLowerCase() === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {order.paymentStatus || 'Pending'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Track Order button for active orders */}
                    {isActive && (
                      <button
                        type="button"
                        onClick={() => navigate(`/tracking/${order.id}`)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-95 transition-all shadow-xs cursor-pointer"
                      >
                        <TruckIcon className="h-4 w-4" />
                        <span>Track Order</span>
                        <ArrowRightIcon className="h-3 w-3" />
                      </button>
                    )}

                    {/* Reorder button for delivered orders */}
                    {isDelivered && (
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 bg-white hover:bg-emerald-50 hover:text-emerald-700 border border-slate-300 hover:border-emerald-300 active:scale-95 transition-all shadow-xs cursor-pointer"
                      >
                        <ArrowPathIcon className="h-3.5 w-3.5" />
                        <span>Reorder</span>
                      </button>
                    )}

                    {/* View tracking details for non-active orders */}
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => navigate(`/tracking/${order.id}`)}
                        className="text-xs font-semibold text-slate-600 hover:text-emerald-700 px-2 py-1 cursor-pointer"
                      >
                        Track Order →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Rate Your Orders Feedback Section */}
      <div className="pt-6 border-t border-slate-200 space-y-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <span>Rate & Review Farmers ⭐</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Share feedback on your delivered harvests to help Godavari farmers maintain quality
          </p>
        </div>

        {/* Feedback Success Notification */}
        {feedbackSuccessMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 flex items-center gap-3">
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0" />
            <span className="text-xs sm:text-sm font-semibold">{feedbackSuccessMsg}</span>
          </div>
        )}

        {unreviewedDeliveredOrders.length === 0 ? (
          <div className="p-6 rounded-2xl bg-white border border-slate-200 text-center space-y-2 shadow-xs">
            <div className="text-3xl">✨</div>
            <h3 className="text-sm sm:text-base font-bold text-slate-800">
              All delivered orders have been reviewed!
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Thank you for rating your farm produce. Your reviews directly support local farmers across West Godavari.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {unreviewedDeliveredOrders.map((order) => {
              const form = getOrderFeedback(order.id);
              const productNames =
                order.items?.map((item) => item.productName).join(', ') || 'Produce';

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border-2 border-slate-200 hover:border-emerald-300 p-5 shadow-xs space-y-4 transition-all"
                >
                  {/* Order & Farmer Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-sm sm:text-base text-slate-900">
                          #{order.id}
                        </span>
                        <span className="text-xs text-slate-300">•</span>
                        <span className="text-xs font-semibold text-slate-600">
                          🧑‍🌾 Farmer:{' '}
                          <strong className="text-slate-900">
                            {order.farmerName || 'Local Farmer'}
                          </strong>
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        🥬 Produce: <strong className="text-slate-700">{productNames}</strong>
                      </p>
                    </div>

                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                      Delivered
                    </span>
                  </div>

                  {/* Star Rating Selector (1-5 clickable stars using ⭐/☆ emoji) */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Overall Experience:
                    </label>
                    <StarRatingPicker
                      rating={form.rating}
                      onChange={(val) => handleFeedbackChange(order.id, 'rating', val)}
                      size="large"
                    />
                  </div>

                  {/* Sub-ratings: Quality (1-5), Freshness (1-5), Delivery (1-5) as small star rows */}
                  <div className="bg-slate-50/80 rounded-xl p-3 sm:p-4 border border-slate-200/80 space-y-2.5">
                    <p className="text-xs font-bold text-slate-700">Sub-Ratings:</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <StarRatingPicker
                        label="Quality"
                        rating={form.qualityRating}
                        onChange={(val) =>
                          handleFeedbackChange(order.id, 'qualityRating', val)
                        }
                      />
                      <StarRatingPicker
                        label="Freshness"
                        rating={form.freshnessRating}
                        onChange={(val) =>
                          handleFeedbackChange(order.id, 'freshnessRating', val)
                        }
                      />
                      <StarRatingPicker
                        label="Delivery"
                        rating={form.deliveryRating}
                        onChange={(val) =>
                          handleFeedbackChange(order.id, 'deliveryRating', val)
                        }
                      />
                    </div>
                  </div>

                  {/* Comment Textarea */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Review & Comments:
                    </label>
                    <textarea
                      rows="2"
                      placeholder="How was the harvest quality, freshness, and delivery service? Write your review here..."
                      value={form.comment}
                      onChange={(e) =>
                        handleFeedbackChange(order.id, 'comment', e.target.value)
                      }
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:bg-white transition-all placeholder:text-slate-400"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      disabled={submittingFeedbackId === order.id}
                      onClick={() => handleFeedbackSubmit(order)}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold shadow-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {submittingFeedbackId === order.id ? (
                        <span>Submitting...</span>
                      ) : (
                        <span>Submit Review ⭐</span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
