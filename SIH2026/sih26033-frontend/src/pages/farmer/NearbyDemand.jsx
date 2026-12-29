import React, { useState, useEffect } from 'react';
import { getDemands } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import {
  MapPinIcon,
  CalendarDaysIcon,
  FunnelIcon,
  ArrowsUpDownIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline';

/**
 * NearbyDemand Page
 * Displays verified procurement requests from commercial buyers, restaurants, and hostels around Bhimavaram.
 */
export default function NearbyDemand() {
  const [demandsList, setDemandsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & sorting
  const [distanceFilter, setDistanceFilter] = useState('all'); // 'all' | '5' | '10' | '20'
  const [sortBy, setSortBy] = useState('distance'); // 'distance' | 'price' | 'urgency' | 'quantity'

  // Modals
  const [selectedDemand, setSelectedDemand] = useState(null);
  const [supplyDemand, setSupplyDemand] = useState(null);
  const [offerQty, setOfferQty] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  const fetchDemands = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getDemands({ status: 'Active' });
      if (res.success && res.data) {
        setDemandsList(res.data);
      } else {
        setError(res.error || 'Failed to fetch demands');
      }
    } catch (err) {
      setError(err.message || 'Error loading nearby demands');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDemands();
  }, []);

  // Filter by distance
  const filteredDemands = demandsList.filter((d) => {
    const dist = Number(d.distanceKm) || 4.5;
    if (distanceFilter === '5') return dist <= 5;
    if (distanceFilter === '10') return dist <= 10;
    if (distanceFilter === '20') return dist <= 20;
    return true;
  });

  // Sort
  const sortedDemands = [...filteredDemands].sort((a, b) => {
    if (sortBy === 'distance') {
      return (Number(a.distanceKm) || 0) - (Number(b.distanceKm) || 0);
    }
    if (sortBy === 'price') {
      return (Number(b.maxPricePerKg) || 0) - (Number(a.maxPricePerKg) || 0);
    }
    if (sortBy === 'quantity') {
      return (Number(b.qtyKg) || 0) - (Number(a.qtyKg) || 0);
    }
    if (sortBy === 'urgency') {
      return new Date(a.requiredBy).getTime() - new Date(b.requiredBy).getTime();
    }
    return 0;
  });

  const handleOpenSupplyModal = (demand) => {
    setSupplyDemand(demand);
    setOfferQty(String(demand.qtyKg));
    setOfferPrice(String(demand.maxPricePerKg));
  };

  const handleSubmitOffer = () => {
    setIsSubmittingOffer(true);
    setTimeout(() => {
      setIsSubmittingOffer(false);
      const matchedId = supplyDemand.id;
      setDemandsList((prev) =>
        prev.map((d) =>
          d.id === matchedId ? { ...d, status: 'Matched' } : d
        )
      );
      setSupplyDemand(null);
      showToast(
        `Offer submitted to ${supplyDemand.buyerName}! A collection vehicle has been alerted.`
      );
    }, 1000);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  const getBuyerTypeBadge = (buyerType) => {
    const type = (buyerType || 'Restaurant').toLowerCase();
    let bg = 'bg-blue-50 text-blue-700 border-blue-200';
    if (type.includes('hostel') || type.includes('college')) {
      bg = 'bg-purple-50 text-purple-700 border-purple-200';
    } else if (type.includes('hotel')) {
      bg = 'bg-amber-50 text-amber-700 border-amber-200';
    } else if (type.includes('retail') || type.includes('mart')) {
      bg = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    }
    return bg;
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-sm font-semibold animate-slide-up">
          <span>🤝</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span>Nearby Demand</span>
            <span className="text-2xl">📈</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Direct procurement requests from hotels, messes & retail hubs in Bhimavaram cluster
          </p>
        </div>

        {/* Filter and Sort bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Distance Filter */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm text-xs">
            <FunnelIcon className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-600">Distance:</span>
            <select
              value={distanceFilter}
              onChange={(e) => setDistanceFilter(e.target.value)}
              className="bg-transparent font-bold text-farm-700 focus:outline-none cursor-pointer"
            >
              <option value="all">All Distances</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="20">Within 20 km</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm text-xs">
            <ArrowsUpDownIcon className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-600">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-transparent font-bold text-farm-700 focus:outline-none cursor-pointer"
            >
              <option value="distance">Nearest First</option>
              <option value="price">Highest Price</option>
              <option value="quantity">Largest Quantity</option>
              <option value="urgency">Urgent Delivery</option>
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Scanning nearby buyer demands..." />
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-700">
          <p className="font-semibold">{error}</p>
          <button
            onClick={fetchDemands}
            className="mt-3 text-xs font-bold underline cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : sortedDemands.length === 0 ? (
        <EmptyState
          icon={<span className="text-4xl">📈</span>}
          title="No Demands Found Matching Your Filter"
          description="Try selecting 'All Distances' to view institutional buyers across the West Godavari region."
          actionLabel="Show All Demands"
          onAction={() => setDistanceFilter('all')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedDemands.map((demand) => (
            <div
              key={demand.id}
              className="bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-md transition-all duration-200 p-5 flex flex-col justify-between"
            >
              <div>
                {/* Top badges: Buyer Type & Distance */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${getBuyerTypeBadge(
                      demand.buyerType
                    )}`}
                  >
                    {demand.buyerType || 'Commercial Buyer'}
                  </span>

                  <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                    <MapPinIcon className="w-3.5 h-3.5 text-farm-600" />
                    {demand.distanceKm ? `${demand.distanceKm} km` : '4.2 km'}
                  </span>
                </div>

                {/* Crop & Quantity */}
                <h3 className="text-xl font-black text-slate-900 flex items-center gap-2">
                  <span>{demand.product}</span>
                </h3>
                <p className="text-sm font-semibold text-slate-600 mt-0.5">
                  {demand.buyerName}
                </p>

                {/* Specs Box */}
                <div className="grid grid-cols-2 gap-2 my-4 p-3 bg-slate-50 rounded-xl border border-slate-100 text-left">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase block">
                      Required Qty
                    </span>
                    <span className="text-base font-black text-slate-900 mt-0.5 block">
                      {demand.qtyKg} kg
                    </span>
                  </div>

                  <div>
                    <span className="text-[11px] font-semibold text-slate-500 uppercase block">
                      Max Buying Price
                    </span>
                    <span className="text-base font-black text-farm-700 mt-0.5 block">
                      ₹{demand.maxPricePerKg}/kg
                    </span>
                  </div>
                </div>

                {/* Delivery Date & Location */}
                <div className="space-y-1 text-xs text-slate-500 mb-4">
                  <div className="flex items-center gap-1.5">
                    <CalendarDaysIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      Required By:{' '}
                      <strong className="text-slate-800 font-semibold">
                        {formatDate(demand.requiredBy) || 'In 2 days'}
                      </strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 line-clamp-1">
                    <MapPinIcon className="w-4 h-4 text-slate-400 shrink-0" />
                    <span className="truncate">{demand.buyerLocation}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedDemand(demand)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors cursor-pointer text-center"
                >
                  View Details
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenSupplyModal(demand)}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white font-bold text-xs shadow-sm transition-colors cursor-pointer text-center"
                >
                  Offer to Supply 🤝
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Demand Details Modal */}
      {selectedDemand && (
        <Modal
          isOpen={Boolean(selectedDemand)}
          onClose={() => setSelectedDemand(null)}
          title={`Procurement Demand: ${selectedDemand.product}`}
          footer={
            <div className="flex items-center justify-between w-full">
              <button
                type="button"
                onClick={() => setSelectedDemand(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = selectedDemand;
                  setSelectedDemand(null);
                  handleOpenSupplyModal(target);
                }}
                className="px-5 py-2 rounded-xl bg-farm-600 text-white text-xs font-bold hover:bg-farm-700"
              >
                Offer to Supply Now →
              </button>
            </div>
          }
        >
          <div className="space-y-4 py-2 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h4 className="font-bold text-slate-900 text-lg">
                  {selectedDemand.buyerName}
                </h4>
                <p className="text-xs text-slate-500">
                  {selectedDemand.buyerType} • {selectedDemand.buyerLocation}
                </p>
              </div>
              <span className="text-xs font-bold text-farm-700 bg-farm-50 border border-farm-200 px-3 py-1 rounded-full">
                {selectedDemand.distanceKm || 4.2} km away
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
              <div>
                <span className="text-xs text-slate-500 block">Total Quantity</span>
                <span className="text-lg font-black text-slate-900">
                  {selectedDemand.qtyKg} kg
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Max Rate</span>
                <span className="text-lg font-black text-farm-700">
                  ₹{selectedDemand.maxPricePerKg}/kg
                </span>
              </div>
            </div>

            {selectedDemand.notes && (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
                <span className="font-bold block mb-1">Buyer Notes & Quality Spec:</span>
                <p>{selectedDemand.notes}</p>
              </div>
            )}

            <div className="space-y-1.5 text-xs text-slate-600">
              <p className="flex items-center gap-2">
                <CalendarDaysIcon className="w-4 h-4 text-slate-400" />
                <span>Required By: <strong>{formatDate(selectedDemand.requiredBy)}</strong></span>
              </p>
              <p className="flex items-center gap-2">
                <PhoneIcon className="w-4 h-4 text-slate-400" />
                <span>Buyer Contact: <strong>{selectedDemand.buyerContact || '+91 94401 55667'}</strong></span>
              </p>
            </div>
          </div>
        </Modal>
      )}

      {/* Offer to Supply Confirmation Modal */}
      {supplyDemand && (
        <Modal
          isOpen={Boolean(supplyDemand)}
          onClose={() => setSupplyDemand(null)}
          title={`Supply Offer: ${supplyDemand.product}`}
          footer={
            <div className="flex items-center justify-end gap-3 w-full">
              <button
                type="button"
                onClick={() => setSupplyDemand(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmitOffer}
                disabled={isSubmittingOffer}
                className="px-5 py-2 rounded-xl bg-farm-600 text-white text-xs font-bold hover:bg-farm-700 flex items-center gap-1.5 shadow-sm"
              >
                {isSubmittingOffer ? 'Submitting...' : 'Confirm Offer 🤝'}
              </button>
            </div>
          }
        >
          <div className="space-y-4 py-2 text-sm">
            <p className="text-xs text-slate-600">
              You are offering to fulfill this demand from{' '}
              <strong>{supplyDemand.buyerName}</strong>. Our Bhimavaram electric dispatch vehicle will schedule pickup at your farm gate.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Quantity You Can Supply (kg)
              </label>
              <input
                type="number"
                value={offerQty}
                onChange={(e) => setOfferQty(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-4 py-2 font-bold text-slate-900 focus:ring-2 focus:ring-farm-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                Your Price per kg (₹)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 font-bold">
                  ₹
                </span>
                <input
                  type="number"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl pl-8 pr-4 py-2 font-bold text-farm-700 focus:ring-2 focus:ring-farm-500"
                />
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
              <span className="font-bold">Total Estimated Value: </span>
              <strong className="text-sm font-black text-emerald-800">
                ₹{((Number(offerQty) || 0) * (Number(offerPrice) || 0)).toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
