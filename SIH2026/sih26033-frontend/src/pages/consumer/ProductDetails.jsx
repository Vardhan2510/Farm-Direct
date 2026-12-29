import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  ArrowLeftIcon,
  CheckBadgeIcon,
  MapPinIcon,
  TruckIcon,
  SparklesIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  CheckIcon,
  PlusIcon,
  MinusIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';
import { StarIcon } from '@heroicons/react/24/solid';
import { getProduceImageUrl } from '../../utils/produceImages';

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItem, items } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [isAdded, setIsAdded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadProduct() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.getProductById(id);
        if (isMounted) {
          if (res?.success && res.data) {
            setProduct(res.data);
          } else {
            // Fallback: try search from getProducts
            const allRes = await api.getProducts();
            const found = allRes?.data?.find((p) => String(p.id) === String(id));
            if (found) {
              setProduct(found);
            } else {
              setError('Product not found');
            }
          }
        }
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load product');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleQtyChange = (delta) => {
    setQty((prev) => {
      const next = Math.round((prev + delta) * 10) / 10;
      return next >= 0.5 ? next : 0.5;
    });
  };

  // Farmer availability calculation
  const isAvailableFromFarmer =
    Boolean(product) &&
    Number(product.availableKg) > 0 &&
    (product.status || 'active').toLowerCase() === 'active';

  const handleAddToCart = () => {
    if (!product || !isAvailableFromFarmer) return;
    addItem(product, qty);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="animate-pulse space-y-6">
          <div className="h-6 w-32 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-80 bg-slate-200 rounded-2xl" />
            <div className="space-y-4">
              <div className="h-8 bg-slate-200 rounded w-3/4" />
              <div className="h-6 bg-slate-200 rounded w-1/3" />
              <div className="h-24 bg-slate-200 rounded-xl" />
              <div className="h-32 bg-slate-200 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 mx-auto rounded-full bg-red-50 flex items-center justify-center text-3xl">
          ⚠️
        </div>
        <h2 className="text-xl font-bold text-slate-800">Product Not Found</h2>
        <p className="text-sm text-slate-500">
          The produce you are looking for might have been sold out or removed.
        </p>
        <button
          onClick={() => navigate('/home')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors shadow-sm"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to Marketplace
        </button>
      </div>
    );
  }

  // Price calculations
  const price = product.pricePerKg || 0;
  const totalPrice = Math.round(price * qty);

  // Transparent pricing breakdown
  // Farmer's Share: 80%
  // Transportation: 10%
  // Packaging: 5%
  // Platform Fee: 5%
  const farmerShare = Math.round(price * 0.8);
  const transportShare = Math.round(price * 0.1);
  const packagingShare = Math.round(price * 0.05);
  const platformFee = Math.round(price * 0.05);

  const inCartQty = items.find((i) => i.productId === product.id)?.qtyKg || 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700 transition-colors p-1 -ml-1 rounded-lg hover:bg-slate-100"
        aria-label="Back to produce list"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        <span>Back to Produce</span>
      </button>

      {/* Product Not Available Right Now Banner */}
      {!isAvailableFromFarmer && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 sm:p-5 flex items-start gap-4 text-rose-900 shadow-sm animate-fade-in">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-600 shrink-0">
            <ExclamationTriangleIcon className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="font-bold text-base sm:text-lg text-rose-900 flex items-center gap-2">
              <span>Product is not available right now</span>
              <span className="text-xs bg-rose-200 text-rose-800 font-semibold px-2 py-0.5 rounded-full">
                Out of Stock
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-rose-750 leading-relaxed">
              This produce is currently unavailable from local farmers in{' '}
              <strong className="font-semibold">{product.farmerVillage || 'the region'}</strong>. Stock is
              either exhausted or awaiting the upcoming harvest cycle. You cannot place orders for this item at this moment.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Image & Details Grid */}
        <div className="lg:col-span-6 space-y-6">
          {/* Large Realistic Photographic Produce Image Section */}
          <div className="rounded-3xl border border-slate-200 overflow-hidden relative shadow-sm aspect-4/3 max-h-96 w-full bg-slate-100">
            <img
              src={getProduceImageUrl(product.name, product.category, product.imageUrl)}
              alt={product.name}
              className={`w-full h-full object-cover object-center transform transition-transform duration-300 ${
                isAvailableFromFarmer ? 'hover:scale-105' : 'grayscale-[40%]'
              }`}
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const fallback = e.currentTarget.parentElement?.querySelector('.emoji-fallback-detail');
                if (fallback) fallback.style.display = 'flex';
              }}
            />
            <div
              className="emoji-fallback-detail w-full h-full items-center justify-center text-9xl bg-emerald-50 select-none"
              style={{ display: 'none' }}
            >
              {product.image || '🥬'}
            </div>

            {/* Availability Overlay Badge */}
            {!isAvailableFromFarmer && (
              <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 bg-rose-600/95 backdrop-blur-xs text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-md">
                ⚠️ Product Not Available Right Now
              </span>
            )}

            {isAvailableFromFarmer && product.organic && (
              <span className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 bg-emerald-600/95 backdrop-blur-xs text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-sm">
                🌱 Certified Organic
              </span>
            )}
            <span className="absolute top-4 right-4 z-10 inline-flex items-center gap-1 bg-white/95 backdrop-blur-xs text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-slate-200 shadow-xs">
              Grade {product.qualityGrade || 'A'}
            </span>
          </div>

          {/* Details Grid */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-4">
              Produce Specifications
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className={`rounded-xl p-3 border ${isAvailableFromFarmer ? 'bg-slate-50 border-slate-100' : 'bg-rose-50/70 border-rose-200'}`}>
                <span className="text-xs text-slate-500 block">Available Stock</span>
                <span className={`text-sm font-bold ${isAvailableFromFarmer ? 'text-slate-800' : 'text-rose-700'}`}>
                  {isAvailableFromFarmer ? `${product.availableKg || 0} kg` : '0 kg (Out of stock)'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="text-xs text-slate-500 block">Harvest Date</span>
                <span className="text-sm font-bold text-slate-800">
                  {product.harvestDate
                    ? new Date(product.harvestDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })
                    : 'Today'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="text-xs text-slate-500 block">Quality Grade</span>
                <span className="text-sm font-bold text-emerald-700">
                  Grade {product.qualityGrade || 'A'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="text-xs text-slate-500 block">Organic</span>
                <span className="text-sm font-bold text-slate-800">
                  {product.organic ? 'Yes (ZBNF)' : 'No (Standard)'}
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="text-xs text-slate-500 block">Shelf Life</span>
                <span className="text-sm font-bold text-slate-800">
                  {product.shelfLifeDays || 7} days
                </span>
              </div>
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                <span className="text-xs text-slate-500 block">Min Order</span>
                <span className="text-sm font-bold text-slate-800">
                  {product.minOrderQty || 0.5} kg
                </span>
              </div>
            </div>
            {product.description && (
              <p className="mt-4 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                {product.description}
              </p>
            )}
          </div>
        </div>

        {/* Right Column: Pricing, Farmer Info, Quantity & Purchase */}
        <div className="lg:col-span-6 space-y-5">
          {/* Header Info */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                {product.category || 'Produce'}
              </span>
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">ID: {product.id}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-extrabold text-emerald-700">
                ₹{product.pricePerKg}
              </span>
              <span className="text-base text-slate-500 font-medium">/{product.unit || 'kg'}</span>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 ml-2">
                Fair Trade Price
              </span>
            </div>
          </div>

          {/* Farmer Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-xl shrink-0">
              🧑‍🌾
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-1">
                <h4 className="font-bold text-slate-800 truncate">
                  {product.farmerName || 'Ravi Kumar'}
                </h4>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                  <CheckBadgeIcon className="h-3.5 w-3.5 text-emerald-600" />
                  Verified
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                <span className="flex items-center gap-1">
                  <MapPinIcon className="h-3.5 w-3.5 text-slate-400" />
                  {product.farmerVillage || 'Bhimavaram'}, AP
                </span>
                <span>•</span>
                <span className="font-medium text-emerald-700">
                  {product.distanceKm || 3.5} km away
                </span>
                <span>•</span>
                <span className="flex items-center gap-1 font-semibold text-amber-600">
                  <StarIcon className="h-3.5 w-3.5 text-amber-500" />
                  {product.farmerRating || '4.9'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1.5">
                <ShieldCheckIcon className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>Zero Budget Natural Farming with Godavari canal irrigation.</span>
              </div>
            </div>
          </div>

          {/* TRANSPARENT PRICING BREAKDOWN CARD */}
          <div className="bg-slate-900 text-white rounded-2xl p-5 shadow-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2 text-white">
                <span>Price Transparency</span>
                <span className="text-base">💡</span>
              </h3>
              <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                <SparklesIcon className="h-3.5 w-3.5" />
                100% Traceable
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Here is exactly where every rupee of your <strong>₹{product.pricePerKg}/kg</strong> goes:
            </p>

            {/* Breakdown Bars */}
            <div className="space-y-3 pt-1">
              {/* Farmer's Share: 80% */}
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-emerald-300 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                    Farmer's Direct Share (80%)
                  </span>
                  <span className="font-bold text-emerald-300">₹{farmerShare}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full w-[80%]" />
                </div>
              </div>

              {/* Transportation: 10% */}
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-blue-300 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                    Electric Transit & Logistics (10%)
                  </span>
                  <span className="font-bold text-blue-300">₹{transportShare}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-500 h-full rounded-full w-[10%]" />
                </div>
              </div>

              {/* Packaging: 5% */}
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-amber-300 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />
                    Eco-Packaging & Crates (5%)
                  </span>
                  <span className="font-bold text-amber-300">₹{packagingShare}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-amber-500 h-full rounded-full w-[5%]" />
                </div>
              </div>

              {/* Platform Fee: 5% */}
              <div>
                <div className="flex justify-between text-xs font-medium mb-1">
                  <span className="text-slate-300 flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                    Platform & Quality Assurance (5%)
                  </span>
                  <span className="font-bold text-slate-300">₹{platformFee}</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-slate-400 h-full rounded-full w-[5%]" />
                </div>
              </div>
            </div>

            {/* Middlemen comparative note */}
            <div className="bg-slate-800/80 rounded-xl p-3 text-[11px] text-slate-300 border border-slate-700/60 leading-relaxed flex items-start gap-2">
              <InformationCircleIcon className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Unlike traditional markets where middlemen take 40-60%, FarmDirect ensures
                farmers get fair value and consumers pay less for fresher food.
              </span>
            </div>
          </div>

          {/* Delivery Estimate & Pooled Delivery Note */}
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold text-xs sm:text-sm">
              <TruckIcon className="h-4 w-4 text-emerald-700 shrink-0" />
              <span>Estimated delivery: Tomorrow, 8 AM - 12 PM</span>
            </div>
            <p className="text-xs text-emerald-800 leading-relaxed pl-6">
              🎉 <strong>Grouped delivery note:</strong> Order with nearby farmers to save on
              delivery in {user?.location || 'Bhimavaram'}!
            </p>
          </div>

          {/* Quantity Selector & Add to Cart */}
          <div className={`border rounded-2xl p-5 shadow-sm space-y-4 ${
            isAvailableFromFarmer ? 'bg-white border-slate-200' : 'bg-slate-50/80 border-slate-200'
          }`}>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-medium text-slate-500 block">Select Quantity</span>
                <span className="text-xs text-slate-400">
                  {isAvailableFromFarmer ? 'Min 0.5 kg' : 'Currently unavailable'}
                </span>
              </div>

              {/* + / - Controls */}
              <div className="flex items-center border border-slate-300 rounded-xl bg-slate-50 p-1">
                <button
                  type="button"
                  onClick={() => handleQtyChange(-0.5)}
                  disabled={!isAvailableFromFarmer || qty <= 0.5}
                  aria-label="Decrease quantity"
                  className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>

                <div className="w-16 text-center font-bold text-slate-800 text-sm">
                  {qty} <span className="text-xs font-normal text-slate-500">kg</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleQtyChange(0.5)}
                  disabled={!isAvailableFromFarmer || qty >= (product.availableKg || 100)}
                  aria-label="Increase quantity"
                  className="w-9 h-9 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed shadow-xs transition-colors"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Total Calculation Row */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <span className="text-sm font-medium text-slate-600">Item Total:</span>
              <span className={`text-xl font-extrabold ${isAvailableFromFarmer ? 'text-emerald-800' : 'text-slate-400'}`}>
                {isAvailableFromFarmer ? `₹${totalPrice}` : '—'}
              </span>
            </div>

            {/* Add to Cart Button or Unavailable Button */}
            {isAvailableFromFarmer ? (
              <button
                type="button"
                onClick={handleAddToCart}
                className={`w-full py-3.5 px-6 rounded-xl font-bold text-base transition-all duration-200 flex items-center justify-center gap-2 shadow-sm ${
                  isAdded
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-[0.99]'
                }`}
              >
                {isAdded ? (
                  <>
                    <CheckIcon className="h-5 w-5" />
                    <span>Added {qty} kg to Cart!</span>
                  </>
                ) : (
                  <>
                    <ShoppingCartIcon className="h-5 w-5" />
                    <span>Add {qty} kg to Cart • ₹{totalPrice}</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled
                className="w-full py-3.5 px-6 rounded-xl font-bold text-base bg-slate-200 text-slate-500 cursor-not-allowed flex items-center justify-center gap-2 shadow-xs"
              >
                <XCircleIcon className="h-5 w-5 text-slate-400" />
                <span>Product Is Not Available Right Now</span>
              </button>
            )}

            {inCartQty > 0 && (
              <div className="text-center">
                <Link
                  to="/cart"
                  className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
                >
                  View in Cart ({inCartQty} kg added) →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
