import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import EmptyState from '../../components/common/EmptyState';
import {
  TrashIcon,
  PlusIcon,
  MinusIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  TruckIcon,
  SparklesIcon,
  MapPinIcon,
  BuildingStorefrontIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { getProduceImageUrl } from '../../utils/produceImages';

export default function CartPage() {
  const { user } = useAuth();
  const {
    items,
    itemCount,
    totalWeight,
    subtotal,
    farmerGroups,
    individualDeliveryCost,
    groupedDeliveryCost,
    deliverySavings,
    updateItemQty,
    removeItem,
    clearCart,
  } = useCart();

  const navigate = useNavigate();
  const [hubInfo, setHubInfo] = useState(null);

  // Load hub delivery aggregation data
  useEffect(() => {
    let isMounted = true;
    async function loadHubInfo() {
      try {
        const res = await api.getDeliveryAggregation();
        if (isMounted && res?.data) {
          setHubInfo(res.data);
        }
      } catch (err) {
        console.error('Failed to load hub info:', err);
      }
    }
    loadHubInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  // Grand total calculation: subtotal + grouped delivery
  const finalDeliveryCost = items.length > 0 ? Math.round(groupedDeliveryCost) : 0;
  const individualDelivery = items.length > 0 ? Math.round(individualDeliveryCost) : 0;
  const calculatedSavings = deliverySavings > 0 ? Math.round(deliverySavings) : Math.max(0, individualDelivery - finalDeliveryCost);
  const grandTotal = Math.round(subtotal + finalDeliveryCost);

  if (!items || items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <EmptyState
          title="Your cart is empty"
          description="Looks like you haven't added any fresh harvest yet. Support local farmers in West Godavari by adding produce to your basket!"
          actionLabel="Explore Fresh Produce 🌾"
          onAction={() => navigate('/home')}
          className="bg-white border border-slate-200 shadow-sm"
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Your Cart 🛒
            </h1>
            <span className="bg-emerald-100 text-emerald-800 text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-full">
              {itemCount} {itemCount === 1 ? 'item' : 'items'} ({totalWeight.toFixed(1)} kg)
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 mt-1">
            <MapPinIcon className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>
              Delivering to {user?.location || 'Bhimavaram, Andhra Pradesh'} • Sourced from{' '}
              {farmerGroups.length} {farmerGroups.length === 1 ? 'farm' : 'local farms'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={clearCart}
            className="text-xs text-red-600 hover:text-red-700 hover:underline font-medium"
          >
            Clear Cart
          </button>
          <Link
            to="/home"
            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200"
          >
            <ArrowLeftIcon className="h-3 w-3" />
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Cart items & Grouped by Farmer section */}
        <div className="lg:col-span-8 space-y-6">
          {/* Cart Items List */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm divide-y divide-slate-100 overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500 flex justify-between">
              <span>Produce Item</span>
              <span>Subtotal</span>
            </div>

            {items.map((item) => {
              const lineTotal = Math.round(item.pricePerKg * item.qtyKg);

              return (
                <div
                  key={item.productId}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
                >
                  {/* Item Image & Details */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                    <div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200 relative">
                      <img
                        src={getProduceImageUrl(item.productName, item.category, item.imageUrl)}
                        alt={item.productName}
                        className="w-full h-full object-cover object-center"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.parentElement?.querySelector('.cart-emoji');
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                      <div
                        className="cart-emoji w-full h-full items-center justify-center text-3xl bg-emerald-50 select-none"
                        style={{ display: 'none' }}
                      >
                        {item.image || '🥬'}
                      </div>
                    </div>

                    <div className="space-y-1 min-w-0">
                      <Link
                        to={`/product/${item.productId}`}
                        className="font-bold text-slate-900 hover:text-emerald-700 text-sm sm:text-base line-clamp-1"
                      >
                        {item.productName}
                      </Link>

                      <div className="text-xs text-slate-500 flex items-center gap-1.5">
                        <span>🧑‍🌾 {item.farmerName}</span>
                        <span className="text-slate-300">•</span>
                        <span>{item.farmerVillage}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-emerald-700 font-medium">
                          {item.distanceKm ? `${item.distanceKm} km` : 'Local'}
                        </span>
                      </div>

                      <div className="text-xs font-semibold text-emerald-700">
                        ₹{item.pricePerKg} <span className="font-normal text-slate-400">/kg</span>
                      </div>
                    </div>
                  </div>

                  {/* Quantity controls & Line Total */}
                  <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                    {/* Quantity Selector */}
                    <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateItemQty(
                            item.productId,
                            Math.max(0, Math.round((item.qtyKg - 0.5) * 10) / 10)
                          )
                        }
                        aria-label={`Decrease ${item.productName} quantity`}
                        className="w-7 h-7 rounded-md bg-white flex items-center justify-center text-slate-600 hover:text-emerald-700 shadow-xs"
                      >
                        <MinusIcon className="h-3 w-3" />
                      </button>

                      <span className="w-14 text-center text-xs font-bold text-slate-800">
                        {item.qtyKg} kg
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          updateItemQty(
                            item.productId,
                            Math.round((item.qtyKg + 0.5) * 10) / 10
                          )
                        }
                        aria-label={`Increase ${item.productName} quantity`}
                        className="w-7 h-7 rounded-md bg-white flex items-center justify-center text-slate-600 hover:text-emerald-700 shadow-xs"
                      >
                        <PlusIcon className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Line Total */}
                    <div className="text-right min-w-[70px]">
                      <span className="block text-base font-extrabold text-slate-900">
                        ₹{lineTotal}
                      </span>
                    </div>

                    {/* Remove button */}
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      aria-label={`Remove ${item.productName} from cart`}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grouped by Farmer Section */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BuildingStorefrontIcon className="h-5 w-5 text-emerald-600" />
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Consolidated Dispatch Clusters
                </h3>
              </div>
              <span className="text-xs bg-emerald-50 text-emerald-700 font-semibold px-2.5 py-0.5 rounded-full border border-emerald-200">
                {farmerGroups.length} {farmerGroups.length === 1 ? 'Dispatch Cluster' : 'Dispatch Clusters'}
              </span>
            </div>

            <p className="text-xs text-slate-500">
              FarmDirect automatically groups items by nearby farms so a single electric vehicle can
              pick up your orders on one consolidated route, cutting emissions and delivery fees.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {farmerGroups.map((group) => (
                <div
                  key={group.farmerId}
                  className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800">
                        🧑‍🌾 {group.farmerName}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {group.farmerVillage} • {group.distanceKm || 3} km away
                      </p>
                    </div>
                    <span className="text-[10px] bg-white border border-slate-200 text-slate-600 px-2 py-0.5 rounded-md font-medium">
                      {group.totalKg.toFixed(1)} kg pooled
                    </span>
                  </div>

                  <div className="border-t border-slate-200/60 pt-2 space-y-1">
                    {group.items.map((it) => (
                      <div
                        key={it.productId}
                        className="text-xs text-slate-600 flex items-center justify-between"
                      >
                        <span className="truncate pr-2">
                          {it.image} {it.productName}
                        </span>
                        <span className="font-semibold text-slate-700 shrink-0">
                          {it.qtyKg} kg
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {hubInfo?.centralHub && (
              <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-3 flex items-center gap-1.5">
                <TruckIcon className="h-3.5 w-3.5 text-emerald-600" />
                <span>Routed via {hubInfo.centralHub} (Zero carbon electric feeder fleet)</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary Card (Sticky on Desktop) */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-bold text-slate-900 border-b border-slate-100 pb-3">
              Order Summary
            </h2>

            {/* Price Calculations */}
            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Items Subtotal ({totalWeight.toFixed(1)} kg)</span>
                <span className="font-semibold text-slate-900">₹{Math.round(subtotal)}</span>
              </div>

              {/* Delivery Section */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Individual Delivery</span>
                  <span className="line-through text-slate-400">₹{individualDelivery}</span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="font-semibold text-emerald-800 flex items-center gap-1">
                    <TruckIcon className="h-4 w-4 text-emerald-600" />
                    Delivery Charge
                  </span>
                  <span className="font-bold text-emerald-700">
                    {finalDeliveryCost === 0 ? 'FREE (≤ 5km)' : `₹${finalDeliveryCost}`}
                  </span>
                </div>

                {calculatedSavings > 0 && (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 flex items-center justify-between text-xs text-emerald-800 font-semibold">
                    <span>You Save with Pooled Transit:</span>
                    <span className="text-emerald-700 font-extrabold">₹{calculatedSavings} 🎉</span>
                  </div>
                )}
              </div>

              {/* 1km Locality Grouping Banner */}
              <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3.5 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-900">
                  <SparklesIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>📍 1km Neighborhood Grouping Active</span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-snug">
                  You are grouped with other households within <strong>1km</strong> in <strong>{user?.location || 'Bhimavaram'}</strong> ordering farm produce.
                </p>
                <div className="bg-white/90 border border-emerald-200 rounded-lg p-2 text-xs space-y-0.5">
                  <span className="font-bold text-slate-800 block text-[11px]">
                    🏬 1km Center Collection Spot:
                  </span>
                  <span className="text-emerald-800 font-semibold block text-[11px]">
                    {user?.location || 'Somavaram'} Community Agri Pickup Point
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    Consumers in your 1km locality collect orders at this common center to slash delivery transit.
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-bold text-emerald-950 pt-1 border-t border-emerald-200">
                  <span>Individual Delivery: ₹60</span>
                  <span className="text-emerald-700 font-extrabold">Grouped: ₹{finalDeliveryCost} (Saved ₹{Math.max(35, calculatedSavings)})</span>
                </div>
              </div>

              {/* Note */}
              <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                💡 <em>Items from nearby farmers and nearby consumers are grouped</em> to reduce
                traffic and ensure farm freshness.
              </p>

              {/* Total Row */}
              <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline">
                <span className="text-base font-bold text-slate-800">Total Payable:</span>
                <div className="text-right">
                  <span className="text-2xl font-extrabold text-emerald-700">₹{grandTotal}</span>
                  <span className="block text-[11px] text-slate-400 font-normal">
                    (Inclusive of all taxes & hub packaging)
                  </span>
                </div>
              </div>
            </div>

            {/* Proceed to Checkout Button */}
            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-base bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <span>Proceed to Checkout</span>
              <ArrowRightIcon className="h-5 w-5" />
            </button>

            {/* Guarantees */}
            <div className="pt-2 text-[11px] text-slate-500 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <ShieldCheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>100% Quality Checked at Bhimavaram Hub</span>
              </div>
              <div className="flex items-center gap-1.5">
                <SparklesIcon className="h-4 w-4 text-amber-500 shrink-0" />
                <span>Zero Middlemen Commission Guarantee</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
