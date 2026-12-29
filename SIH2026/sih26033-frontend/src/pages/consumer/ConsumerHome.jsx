import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import {
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  MapPinIcon,
  CalendarDaysIcon,
  CheckIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid';
import { getProduceImageUrl } from '../../utils/produceImages';

const CATEGORIES = [
  { id: 'all', name: 'All Produce', icon: '🌾' },
  { id: 'Vegetables', name: 'Vegetables', icon: '🥬' },
  { id: 'Fruits', name: 'Fruits', icon: '🍎' },
  { id: 'Grains', name: 'Grains', icon: '🌾' },
  { id: 'Spices', name: 'Spices', icon: '🌶️' },
  { id: 'Dairy', name: 'Dairy', icon: '🥛' },
];

export default function ConsumerHome() {
  const { user } = useAuth();
  const { addItem, items } = useCart();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('recommended');
  const [maxDistance, setMaxDistance] = useState('all');
  const [organicOnly, setOrganicOnly] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [addedAnimationId, setAddedAnimationId] = useState(null);

  // Fetch products on mount
  useEffect(() => {
    let isMounted = true;
    async function loadProducts() {
      setLoading(true);
      try {
        const response = await api.getProducts();
        if (isMounted && response?.data) {
          setProducts(response.data);
        }
      } catch (err) {
        console.error('Failed to load products:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Farmer availability filter (default: only show produce currently available from farmers)
    if (onlyAvailable) {
      list = list.filter((p) => {
        const hasStock = Number(p.availableKg) > 0;
        const isActive = (p.status || 'active').toLowerCase() === 'active';
        return hasStock && isActive;
      });
    }

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter(
        (p) => (p.category || '').toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Search query filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.farmerName || '').toLowerCase().includes(q) ||
          (p.farmerVillage || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }

    // Distance filter
    if (maxDistance !== 'all') {
      const maxKm = parseFloat(maxDistance);
      list = list.filter((p) => (p.distanceKm || 0) <= maxKm);
    }

    // Organic only filter
    if (organicOnly) {
      list = list.filter((p) => p.organic);
    }

    // Sorting
    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.pricePerKg - b.pricePerKg);
        break;
      case 'price-desc':
        list.sort((a, b) => b.pricePerKg - a.pricePerKg);
        break;
      case 'distance':
        list.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
        break;
      case 'rating':
        list.sort((a, b) => (b.farmerRating || 4.8) - (a.farmerRating || 4.8));
        break;
      default:
        // Default / recommended: blend of freshness & proximity
        break;
    }

    return list;
  }, [products, onlyAvailable, selectedCategory, searchTerm, maxDistance, organicOnly, sortBy]);

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    const isAvailableFromFarmer =
      Number(product.availableKg) > 0 &&
      (product.status || 'active').toLowerCase() === 'active';
    if (!isAvailableFromFarmer) return;

    addItem(product, 1);
    setAddedAnimationId(product.id);
    setTimeout(() => {
      setAddedAnimationId(null);
    }, 1200);
  };

  const getCartQuantity = (productId) => {
    const item = items.find((i) => i.productId === productId);
    return item ? item.qtyKg : 0;
  };

  const clearAllFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setSortBy('recommended');
    setMaxDistance('all');
    setOrganicOnly(false);
    setOnlyAvailable(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* 1. Header Greeting Section */}
      <section className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 text-white rounded-2xl p-6 sm:p-8 shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 text-9xl select-none pointer-events-none">
          🥦
        </div>
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-emerald-800/60 backdrop-blur-sm px-3 py-1 rounded-full text-xs sm:text-sm font-medium text-emerald-100 mb-3">
            <MapPinIcon className="h-4 w-4 text-amber-300" />
            <span>Delivering in {user?.location || 'Bhimavaram, Andhra Pradesh'}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Hi {user?.name || 'Shopper'}! 🛒
          </h1>
          <p className="mt-2 text-emerald-100 text-sm sm:text-base leading-relaxed">
            Fresh harvest straight from local fields of West Godavari. Zero middlemen, fair
            prices for farmers, harvested this morning for your kitchen.
          </p>
        </div>
      </section>

      {/* 2. Full Width Search Bar */}
      <section className="relative">
        <div className="relative flex items-center">
          <MagnifyingGlassIcon className="absolute left-4 h-5 w-5 text-slate-400 pointer-events-none" />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for vegetables, fruits, grains, spices, farmers..."
            aria-label="Search produce"
            className="w-full pl-12 pr-10 py-3.5 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 text-sm sm:text-base shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute right-3.5 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </section>

      {/* 3. Category Horizontal Scrollable Pills */}
      <section>
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory.toLowerCase() === cat.id.toLowerCase();
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all duration-150 ${
                  isSelected
                    ? 'bg-emerald-700 text-white shadow-sm ring-2 ring-emerald-700/20'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 4. Filter & Sort Toolbar */}
      <section className="bg-white rounded-xl border border-slate-200/80 p-3 sm:p-4 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500">
            <AdjustmentsHorizontalIcon className="h-4 w-4 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-700">Filter & Sort</span>
            <span className="text-slate-400">({filteredProducts.length} items)</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            {/* Farmer Availability Filter Toggle */}
            <button
              onClick={() => setOnlyAvailable(!onlyAvailable)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold border transition-all ${
                onlyAvailable
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-emerald-300'
              }`}
              title={onlyAvailable ? 'Showing produce currently in stock from farmers' : 'Showing all produce'}
            >
              <span className={`w-2 h-2 rounded-full ${onlyAvailable ? 'bg-emerald-600' : 'bg-slate-400'}`} />
              <span>{onlyAvailable ? 'Available from Farmers' : 'Show All Produce'}</span>
              {onlyAvailable && <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />}
            </button>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products by"
                className="appearance-none bg-slate-50 border border-slate-300 rounded-lg pl-3 pr-8 py-2 text-xs sm:text-sm text-slate-700 font-medium hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="recommended">Featured / Fresh</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="distance">Distance: Nearest First</option>
                <option value="rating">Farmer Rating: Highest</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400">
                ▾
              </span>
            </div>

            {/* Distance Radius Filter */}
            <div className="relative">
              <select
                value={maxDistance}
                onChange={(e) => setMaxDistance(e.target.value)}
                aria-label="Filter by distance"
                className="appearance-none bg-slate-50 border border-slate-300 rounded-lg pl-3 pr-8 py-2 text-xs sm:text-sm text-slate-700 font-medium hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="all">Distance: All</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="15">Within 15 km</option>
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400">
                ▾
              </span>
            </div>

            {/* Organic Badge Filter Toggle */}
            <button
              onClick={() => setOrganicOnly(!organicOnly)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                organicOnly
                  ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                  : 'bg-slate-50 border-slate-300 text-slate-700 hover:border-emerald-300'
              }`}
            >
              <span>🌱 Organic Only</span>
              {organicOnly && <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />}
            </button>

            {/* Reset Filters button if any active */}
            {(searchTerm ||
              selectedCategory !== 'all' ||
              sortBy !== 'recommended' ||
              maxDistance !== 'all' ||
              organicOnly ||
              !onlyAvailable) && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-red-600 hover:text-red-700 hover:underline px-2 py-1 font-medium"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      </section>

      {/* 5. Products Grid / Skeleton / Empty State */}
      <section>
        {loading ? (
          /* Loading skeleton grid */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm p-4 animate-pulse space-y-3"
              >
                <div className="h-36 bg-slate-100 rounded-xl w-full" />
                <div className="h-4 bg-slate-200 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
                <div className="flex justify-between items-center pt-2">
                  <div className="h-5 bg-slate-200 rounded w-1/3" />
                  <div className="h-8 bg-slate-200 rounded-lg w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty state */
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-4 max-w-lg mx-auto my-8">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-50 flex items-center justify-center text-3xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-slate-800">No produce matches your filters</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              We couldn't find any produce matching your current search or filters. Try adjusting
              your keywords, distance, or category selection.
            </p>
            <button
              onClick={clearAllFilters}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors shadow-sm"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* Products Grid (2 cols mobile, 3 cols tablet, 4 cols desktop) */
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredProducts.map((product) => {
              const inCartQty = getCartQuantity(product.id);
              const isJustAdded = addedAnimationId === product.id;
              const isAvailableFromFarmer =
                Number(product.availableKg) > 0 &&
                (product.status || 'active').toLowerCase() === 'active';

              return (
                <div
                  key={product.id}
                  className={`group bg-white rounded-2xl border transition-all duration-200 overflow-hidden flex flex-col justify-between relative ${
                    isAvailableFromFarmer
                      ? 'border-slate-200 hover:border-emerald-300 hover:shadow-md'
                      : 'border-slate-200/80 bg-slate-50/40 opacity-90'
                  }`}
                >
                  {/* Organic Badge */}
                  {product.organic && (
                    <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 bg-emerald-100/90 backdrop-blur-sm text-emerald-800 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shadow-xs">
                      🌱 Organic
                    </span>
                  )}

                  {/* Distance Pill */}
                  <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 bg-white/90 backdrop-blur-sm text-slate-600 text-[11px] font-medium px-2 py-0.5 rounded-full shadow-xs border border-slate-100">
                    <MapPinIcon className="h-3 w-3 text-emerald-600" />
                    {product.distanceKm ? `${product.distanceKm} km` : '3 km'}
                  </span>

                  {/* Clickable Image & Header Link */}
                  <Link
                    to={`/product/${product.id}`}
                    className="block p-4 pb-2 focus:outline-none"
                    aria-label={`View details for ${product.name}`}
                  >
                    {/* Realistic Photographic Produce Image */}
                    <div className="w-full h-40 rounded-xl overflow-hidden bg-slate-100 relative group-hover:shadow-xs transition-all">
                      <img
                        src={getProduceImageUrl(product.name, product.category, product.imageUrl)}
                        alt={product.name}
                        loading="lazy"
                        className={`w-full h-full object-cover object-center transition-transform duration-300 ${
                          isAvailableFromFarmer ? 'group-hover:scale-105' : 'grayscale-[40%]'
                        }`}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                          const fallback = e.currentTarget.parentElement?.querySelector('.emoji-fallback');
                          if (fallback) fallback.style.display = 'flex';
                        }}
                      />
                      <div
                        className="emoji-fallback w-full h-full items-center justify-center text-5xl bg-emerald-50 select-none"
                        style={{ display: 'none' }}
                      >
                        {product.image || '🥬'}
                      </div>

                      {/* Not Available Overlay */}
                      {!isAvailableFromFarmer && (
                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center">
                          <span className="bg-rose-600 text-white font-bold text-[11px] px-2.5 py-1 rounded-full shadow-sm">
                            Not Available Right Now
                          </span>
                          <span className="text-white text-[10px] font-medium mt-1 drop-shadow">
                            Out of stock from farmers
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Product Name */}
                    <h3 className="mt-3 font-semibold text-slate-900 text-sm sm:text-base line-clamp-1 group-hover:text-emerald-700 transition-colors">
                      {product.name}
                    </h3>

                    {/* Farmer details */}
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1 line-clamp-1">
                      <span>🧑‍🌾 {product.farmerName || 'Farmer'}</span>
                      <span className="text-slate-300">•</span>
                      <span className="truncate">{product.farmerVillage || 'Bhimavaram'}</span>
                    </p>

                    {/* Harvest Date & Rating OR Not Available notice */}
                    {isAvailableFromFarmer ? (
                      <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                        <span className="flex items-center gap-1 text-[11px] text-slate-500">
                          <CalendarDaysIcon className="h-3.5 w-3.5 text-slate-400" />
                          {product.harvestDate
                            ? new Date(product.harvestDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })
                            : 'Today'}
                        </span>

                        <span className="flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded text-[11px]">
                          <StarIconSolid className="h-3 w-3 text-amber-500" />
                          {product.farmerRating || '4.8'}
                        </span>
                      </div>
                    ) : (
                      <div className="mt-2 text-[11px] font-semibold text-rose-600 bg-rose-50 border border-rose-200 px-2 py-1 rounded-lg flex items-center gap-1">
                        <span>⚠️</span>
                        <span className="truncate">Product is not available right now</span>
                      </div>
                    )}
                  </Link>

                  {/* Card Bottom: Price & Add to Cart */}
                  <div className="p-4 pt-2 border-t border-slate-100 bg-slate-50/50 mt-auto">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-base sm:text-lg font-extrabold text-emerald-700">
                          ₹{product.pricePerKg}
                          <span className="text-xs font-normal text-slate-500">
                            /{product.unit || 'kg'}
                          </span>
                        </div>
                        {isAvailableFromFarmer && inCartQty > 0 && (
                          <div className="text-[10px] text-emerald-600 font-semibold">
                            {inCartQty} kg in cart
                          </div>
                        )}
                      </div>

                      {isAvailableFromFarmer ? (
                        <button
                          onClick={(e) => handleAddToCart(product, e)}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all shadow-xs ${
                            isJustAdded
                              ? 'bg-emerald-700 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white active:scale-95'
                          }`}
                          aria-label={`Add ${product.name} to cart`}
                        >
                          {isJustAdded ? (
                            <>
                              <CheckIcon className="h-4 w-4" />
                              <span>Added</span>
                            </>
                          ) : (
                            <>
                              <PlusIcon className="h-4 w-4" />
                              <span>Add</span>
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          disabled
                          className="inline-flex items-center justify-center px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-200 text-slate-500 cursor-not-allowed"
                          title="Product is not available right now from farmers"
                        >
                          Not Available
                        </button>
                      )}
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="block text-center text-[11px] text-slate-500 hover:text-emerald-700 font-medium mt-2 pt-1 border-t border-slate-200/50"
                    >
                      View Details →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
