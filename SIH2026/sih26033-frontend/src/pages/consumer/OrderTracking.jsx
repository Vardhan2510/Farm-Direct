import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  ArrowLeftIcon,
  MapPinIcon,
  ClockIcon,
  PhoneIcon,
  BuildingStorefrontIcon,
  SparklesIcon,
  ShieldCheckIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';
import { CheckIcon } from '@heroicons/react/24/solid';
import { getProduceEmoji } from '../../utils/produceImages';

const TIMELINE_STEPS = [
  {
    step: 1,
    title: 'Order Placed',
    description: 'Your order has been placed',
    icon: '📝',
    matchKeys: ['placed'],
  },
  {
    step: 2,
    title: 'Order Confirmed (Demand Aggregated)',
    description: 'Order confirmed and demand pooled',
    icon: '🤝',
    matchKeys: ['confirmed'],
  },
  {
    step: 3,
    title: 'Farmers Matched & Price Finalized',
    description: 'Matched with nearby farmers',
    icon: '🧑‍🌾',
    matchKeys: ['farmers matched', 'matched', 'farmersmatched'],
  },
  {
    step: 4,
    title: 'Route Optimized',
    description: 'Delivery route has been optimized',
    icon: '🗺️',
    matchKeys: ['route optimized', 'routeoptimized'],
  },
  {
    step: 5,
    title: 'Pickup in Progress',
    description: 'Produce being collected from farms',
    icon: '🚜',
    matchKeys: ['pickup in progress', 'pickupinprogress', 'in transit', 'harvesting'],
  },
  {
    step: 6,
    title: 'Out for Delivery',
    description: 'On the way to you',
    icon: '🚚',
    matchKeys: ['out for delivery', 'outfordelivery'],
  },
  {
    step: 7,
    title: 'Delivered',
    description: 'Delivered to your doorstep',
    icon: '🏡',
    matchKeys: ['delivered', 'completed'],
  },
];

export default function OrderTracking() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { itemCount } = useCart();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadOrder() {
      setLoading(true);
      setError(null);
      try {
        let found = null;
        if (api.getOrderById) {
          const res = await api.getOrderById(orderId);
          if (res?.success && res.data) {
            found = res.data;
          }
        }
        if (!found) {
          const allRes = await api.getOrders();
          if (allRes?.data) {
            found = allRes.data.find((o) => String(o.id) === String(orderId));
          }
        }

        if (isMounted) {
          if (found) {
            setOrder(found);
          } else {
            setError(`Order #${orderId} not found`);
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load order');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadOrder();
    return () => {
      isMounted = false;
    };
  }, [orderId]);

  // Determine current active step index (0 to 6)
  const currentStepIndex = useMemo(() => {
    if (!order) return 0;
    const normStatus = (order.status || '').toLowerCase().replace(/[\s-_]/g, '');

    for (let i = TIMELINE_STEPS.length - 1; i >= 0; i--) {
      const keys = TIMELINE_STEPS[i].matchKeys.map((k) => k.replace(/[\s-_]/g, ''));
      if (keys.includes(normStatus)) {
        return i;
      }
    }
    return 0;
  }, [order]);

  const isDelivered = order && (order.status || '').toLowerCase().trim() === 'delivered';

  // Dynamic arrival estimate
  const estimatedArrival = useMemo(() => {
    if (!order) return '';
    if (isDelivered) return 'Delivered successfully to your address';

    switch (currentStepIndex) {
      case 5: // Out for Delivery
        return 'Arriving in ~25-45 minutes (Today)';
      case 4: // Pickup in Progress
        return 'Today, estimated by 11:30 AM';
      case 3: // Route Optimized
        return 'Today, estimated by 1:00 PM';
      case 2: // Farmers Matched
      case 1: // Confirmed
      case 0: // Placed
      default:
        return order.deliverySlot || 'Tomorrow, 8:00 AM - 12:00 PM';
    }
  }, [order, currentStepIndex, isDelivered]);

  // Helper to extract timestamp for a step
  const getStepTimestamp = (stepIndex) => {
    if (!order) return '';
    const stepDef = TIMELINE_STEPS[stepIndex];
    if (order.timeline && Array.isArray(order.timeline)) {
      const match = order.timeline.find((t) => {
        const tStatus = (t.status || '').toLowerCase().replace(/[\s-_]/g, '');
        return stepDef.matchKeys.some((k) => k.replace(/[\s-_]/g, '') === tStatus);
      });
      if (match && match.timestamp) {
        return match.timestamp;
      }
    }

    // Realistic progressive timestamp based on order.createdAt
    if (order.createdAt && stepIndex <= currentStepIndex) {
      const baseDate = new Date(
        order.createdAt.includes(' ') && !order.createdAt.includes('T')
          ? order.createdAt.replace(' ', 'T')
          : order.createdAt
      );
      if (!isNaN(baseDate.getTime())) {
        const offsetMinutes = stepIndex * 25;
        const stepTime = new Date(baseDate.getTime() + offsetMinutes * 60000);
        return stepTime.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    }

    if (stepIndex <= currentStepIndex) return 'Completed';
    return 'Pending';
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse space-y-6">
        <div className="h-6 w-32 bg-slate-200 rounded" />
        <div className="h-32 bg-slate-200 rounded-2xl" />
        <div className="h-64 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center text-3xl">
          📦
        </div>
        <h2 className="text-xl font-bold text-slate-800">Order Not Found</h2>
        <p className="text-sm text-slate-500">
          We couldn't locate order #{orderId}. Please check the ID or return to your orders.
        </p>
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors shadow-sm"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Top Navigation Row */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/orders')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors p-1 -ml-1 rounded-lg hover:bg-slate-100"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Back to My Orders</span>
        </button>

        {itemCount > 0 && (
          <Link
            to="/cart"
            className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200 hover:bg-emerald-100"
          >
            {itemCount} items in cart →
          </Link>
        )}
      </div>

      {/* 1. Order Header Card */}
      <div className="bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-800 text-white rounded-3xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 opacity-10 text-9xl select-none pointer-events-none">
          🚚
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-emerald-900/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold text-emerald-200 mb-2">
              <SparklesIcon className="h-3.5 w-3.5 text-amber-300" />
              <span>Live Cluster Dispatch Tracking</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Order #{order.id}
            </h1>
            <p className="text-emerald-100 text-xs sm:text-sm mt-1 flex flex-wrap items-center gap-2">
              <span>Placed on {order.createdAt || 'Recent'}</span>
              <span>•</span>
              <span>{order.items?.length || 1} items</span>
              <span>•</span>
              <span className="font-semibold text-white">₹{order.totalAmount}</span>
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-4 border border-white/15 text-left sm:text-right shrink-0">
            <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-bold">
              Estimated Arrival
            </span>
            <span className="text-sm sm:text-base font-extrabold text-white block mt-0.5">
              {estimatedArrival}
            </span>
            <span className="text-[11px] text-emerald-200 font-medium">
              Hub: {order.collectionPoint || 'Bhimavaram Central Agri Hub'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. VISUAL TIMELINE */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Delivery Progress Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Zero middlemen direct-from-farm fulfillment workflow
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Current Status:</span>
            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
              {order.status || 'In Transit'}
            </span>
          </div>
        </div>

        {/* DESKTOP TIMELINE (Horizontal) */}
        <div className="hidden lg:block pt-4 pb-2">
          <div className="relative flex items-start justify-between">
            {TIMELINE_STEPS.map((step, idx) => {
              const isCompleted = isDelivered || idx < currentStepIndex;
              const isCurrent = !isDelivered && idx === currentStepIndex;
              const timestamp = getStepTimestamp(idx);

              return (
                <div
                  key={step.step}
                  className="relative flex flex-col items-center text-center flex-1 group"
                >
                  {/* Connecting Line to next step */}
                  {idx < TIMELINE_STEPS.length - 1 && (
                    <div
                      className={`absolute top-5 left-1/2 w-full h-1 z-0 transition-colors duration-300 ${
                        isDelivered || idx < currentStepIndex
                          ? 'bg-emerald-500'
                          : 'bg-slate-200'
                      }`}
                    />
                  )}

                  {/* Step Node Icon / Dot */}
                  <div
                    className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200 ${
                      isCompleted
                        ? 'bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-100'
                        : isCurrent
                        ? 'bg-blue-600 text-white shadow-md ring-4 ring-blue-100 animate-pulse'
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isCompleted ? (
                      <CheckIcon className="h-5 w-5" />
                    ) : isCurrent ? (
                      <span className="text-base">{step.icon}</span>
                    ) : (
                      <span className="text-xs font-semibold">{step.step}</span>
                    )}
                  </div>

                  {/* Step Title & Timestamp */}
                  <div className="mt-3 px-1 w-full space-y-1">
                    <span
                      className={`block text-xs font-bold leading-tight ${
                        isCompleted
                          ? 'text-emerald-900'
                          : isCurrent
                          ? 'text-blue-900 font-extrabold'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </span>
                    <span className="block text-[11px] text-slate-500 line-clamp-2">
                      {step.description}
                    </span>
                    {timestamp && (
                      <span
                        className={`inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          isCompleted
                            ? 'text-emerald-700 bg-emerald-50'
                            : isCurrent
                            ? 'text-blue-700 bg-blue-50 font-bold'
                            : 'text-slate-400'
                        }`}
                      >
                        {timestamp}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* MOBILE TIMELINE (Vertical) */}
        <div className="block lg:hidden space-y-6 pt-2">
          {TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = isDelivered || idx < currentStepIndex;
            const isCurrent = !isDelivered && idx === currentStepIndex;
            const timestamp = getStepTimestamp(idx);

            return (
              <div key={step.step} className="relative flex items-start gap-4">
                {/* Connecting Vertical Line */}
                {idx < TIMELINE_STEPS.length - 1 && (
                  <div
                    className={`absolute top-9 left-4 -ml-0.5 w-1 h-full z-0 ${
                      isDelivered || idx < currentStepIndex
                        ? 'bg-emerald-500'
                        : 'bg-slate-200'
                    }`}
                  />
                )}

                {/* Node */}
                <div
                  className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-sm ring-4 ring-emerald-100'
                      : isCurrent
                      ? 'bg-blue-600 text-white shadow-md ring-4 ring-blue-100 animate-pulse'
                      : 'bg-white border-2 border-slate-300 text-slate-400'
                  }`}
                >
                  {isCompleted ? (
                    <CheckIcon className="h-4 w-4" />
                  ) : isCurrent ? (
                    <span className="text-xs">{step.icon}</span>
                  ) : (
                    <span className="text-xs font-semibold">{step.step}</span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 pb-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3
                      className={`text-sm font-bold ${
                        isCompleted
                          ? 'text-emerald-900'
                          : isCurrent
                          ? 'text-blue-900 font-extrabold'
                          : 'text-slate-400'
                      }`}
                    >
                      {step.title}
                    </h3>
                    {timestamp && (
                      <span
                        className={`text-[10px] font-semibold shrink-0 px-2 py-0.5 rounded ${
                          isCompleted
                            ? 'text-emerald-700 bg-emerald-50'
                            : isCurrent
                            ? 'text-blue-700 bg-blue-50'
                            : 'text-slate-400'
                        }`}
                      >
                        {timestamp}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. ORDER DETAILS CARD BELOW */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Sub-card: Items List */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
            <span>Ordered Items</span>
            <span className="text-xs font-normal text-slate-500">
              ({order.items?.length || 0} produce varieties)
            </span>
          </h3>

          <div className="divide-y divide-slate-100">
            {order.items &&
              order.items.map((item, i) => (
                <div key={i} className="py-2.5 flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{item.image || getProduceEmoji(item.productName, item.category)}</span>
                    <div>
                      <span className="font-bold text-slate-800 block">
                        {item.productName}
                      </span>
                      <span className="text-slate-400 text-xs">
                        {item.qtyKg} {item.unit || 'kg'} @ ₹{item.pricePerKg}/{item.unit || 'kg'}
                      </span>
                    </div>
                  </div>
                  <span className="font-extrabold text-slate-900">
                    ₹{Math.round(item.qtyKg * item.pricePerKg)}
                  </span>
                </div>
              ))}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
            <div className="flex justify-between">
              <span>Delivery Fee (Pooled Eco-Transit):</span>
              <span className="font-semibold text-emerald-700">₹{order.deliveryFee || 25}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-100">
              <span>Total Paid:</span>
              <span className="text-emerald-700 text-base">₹{order.totalAmount}</span>
            </div>
          </div>
        </div>

        {/* Right Sub-card: Farmer info & Delivery address */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
          {/* Farmer & Hub Info */}
          <div>
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3 mb-3">
              Farmer Sourcing & Hub
            </h3>
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                  <BuildingStorefrontIcon className="h-4 w-4 text-emerald-600" />
                  🧑‍🌾 {order.farmerName || 'Ravi Kumar'}
                </span>
                <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-md">
                  Verified Local Farm
                </span>
              </div>
              <div className="bg-emerald-50/80 rounded-xl p-3 border border-emerald-200 text-xs space-y-1">
                <span className="font-bold text-emerald-900 block flex items-center gap-1">
                  <span>📍 1km Neighborhood Center Collection Hub</span>
                </span>
                <p className="text-slate-700 font-semibold">
                  {order.collectionPoint || 'Center of 1km Locality Collection Hub'}
                </p>
                <p className="text-[11px] text-emerald-700">
                  Consumers within 1km collect orders from this common pickup hub.
                </p>
              </div>
              <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 pt-1">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                <span>Zero middlemen - direct payout to local farmers</span>
              </div>
            </div>
          </div>

          {/* Destination Address */}
          <div>
            <h3 className="font-bold text-base text-slate-900 border-b border-slate-100 pb-3 mb-3">
              Delivery Destination
            </h3>
            <div className="text-xs text-slate-600 space-y-1.5">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <UserCircleIcon className="h-4 w-4 text-emerald-600" />
                <span>{order.buyerName || user?.name || 'Consumer'}</span>
                <span className="text-slate-400 font-normal flex items-center gap-1">
                  <PhoneIcon className="h-3 w-3 text-slate-400" />
                  {order.buyerPhone || '+91 98490 87654'}
                </span>
              </div>
              <div className="flex items-start gap-2 text-slate-600 pl-0.5">
                <MapPinIcon className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  {order.buyerAddress || 'J.P. Road, Bhimavaram, West Godavari - 534202'}
                </p>
              </div>
              <div className="flex items-center gap-2 text-slate-500 pl-0.5 pt-1">
                <ClockIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Slot: {order.deliverySlot || 'Tomorrow Morning'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
