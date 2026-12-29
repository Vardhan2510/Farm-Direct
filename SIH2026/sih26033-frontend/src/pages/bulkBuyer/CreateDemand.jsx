import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { getProfileCompleteness } from '../../utils/verificationHelper';
import {
  ArrowLeftIcon,
  SparklesIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  BookmarkIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  MapPinIcon,
  CurrencyRupeeIcon,
  ScaleIcon,
  ShieldExclamationIcon,
  IdentificationIcon,
} from '@heroicons/react/24/outline';

const PRODUCT_OPTIONS = [
  'Potato',
  'Tomato',
  'Rice',
  'Mango',
  'Green Chili',
  'Onion',
  'Brinjal',
  'Banana',
  'Coconut',
  'Drumstick',
  'Papaya',
];

const BUYER_TYPES = [
  'Restaurant',
  'Hotel',
  'Supermarket',
  'Hostel',
  'Canteen',
  'Apartment Community',
  'Small Retailer',
  'Retail Store',
  'Caterer',
  'Hospital',
];

// Reference standard Godavari APMC baseline prices to assist buyer pricing
const PRICE_BENCHMARKS = {
  Potato: { avg: 25, min: 18, max: 30 },
  Tomato: { avg: 26, min: 20, max: 32 },
  Rice: { avg: 54, min: 48, max: 62 },
  Mango: { avg: 105, min: 90, max: 130 },
  'Green Chili': { avg: 72, min: 60, max: 85 },
  Onion: { avg: 30, min: 24, max: 38 },
  Brinjal: { avg: 24, min: 18, max: 30 },
  Banana: { avg: 40, min: 32, max: 48 },
  Coconut: { avg: 34, min: 28, max: 42 },
  Drumstick: { avg: 46, min: 35, max: 55 },
  Papaya: { avg: 28, min: 22, max: 34 },
};

export default function CreateDemand() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [productOptions, setProductOptions] = useState([]);

  useEffect(() => {
    if (api.getProduceOptions) {
      api.getProduceOptions().then((opts) => {
        if (Array.isArray(opts) && opts.length > 0) {
          const names = Array.from(new Set(opts.map((o) => o.value)));
          setProductOptions(names);
          if (names.length > 0) {
            setFormData((prev) => ({
              ...prev,
              product: prev.product && names.includes(prev.product) ? prev.product : names[0]
            }));
          }
        }
      });
    }
  }, []);

  const [formData, setFormData] = useState({
    product: 'Tomato',
    qtyKg: '',
    minPricePerKg: '',
    maxPricePerKg: '',
    requiredBy: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
    buyerLocation: user?.location || 'Local Delivery Hub',
    buyerType: 'Restaurant',
    notes: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);

  // Requirement 4: Verification & profile completeness enforcement for bulk buyers
  const completeness = getProfileCompleteness(user, 'bulkbuyer');
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.product) {
      newErrors.product = 'Please select a commodity';
    }
    const qty = Number(formData.qtyKg);
    if (!formData.qtyKg || isNaN(qty) || qty <= 0) {
      newErrors.qtyKg = 'Quantity must be greater than 0 kg';
    } else if (qty < 10) {
      newErrors.qtyKg = 'Bulk requirements should be at least 10 kg';
    }

    const minP = Number(formData.minPricePerKg);
    const maxP = Number(formData.maxPricePerKg);
    if (!formData.minPricePerKg || isNaN(minP) || minP <= 0) {
      newErrors.minPricePerKg = 'Minimum price must be greater than ₹0';
    }
    if (!formData.maxPricePerKg || isNaN(maxP) || maxP <= 0) {
      newErrors.maxPricePerKg = 'Maximum price must be greater than ₹0';
    } else if (minP && maxP < minP) {
      newErrors.maxPricePerKg = 'Max price must be greater than or equal to min price';
    }

    if (!formData.requiredBy) {
      newErrors.requiredBy = 'Required by date is required';
    } else {
      const today = new Date().toISOString().split('T')[0];
      if (formData.requiredBy < today) {
        newErrors.requiredBy = 'Date cannot be in the past';
      }
    }

    if (!formData.buyerLocation?.trim()) {
      newErrors.buyerLocation = 'Delivery location is required';
    }

    if (!formData.buyerType) {
      newErrors.buyerType = 'Buyer category is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Requirement 4: Bulkbuyer must complete profile and verify ID before posting procurement requirements
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      toast?.warning?.('Complete profile and verify Government ID before posting requirements.');
      return;
    }

    if (!validate()) {
      toast?.error?.('Please correct the errors in the form');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        userId: user?.id,
        product: formData.product,
        qtyKg: Number(formData.qtyKg),
        minPricePerKg: Number(formData.minPricePerKg),
        maxPricePerKg: Number(formData.maxPricePerKg),
        priceRange: `₹${formData.minPricePerKg} - ₹${formData.maxPricePerKg} / kg`,
        requiredBy: formData.requiredBy,
        buyerLocation: formData.buyerLocation.trim(),
        buyerType: formData.buyerType,
        buyerName: user?.name || 'Bulk Procurement Partner',
        buyerContact: user?.phone || '+91 94400 12345',
        notes: formData.notes?.trim() || '',
      };

      const res = await api.createDemand(payload);
      if (res.success && res.data) {
        toast?.success?.('Procurement requirement posted successfully! Searching farmers...');
        navigate('/bulk/matches', {
          state: {
            demandId: res.data.id,
            demand: res.data,
            newlyCreated: true,
          },
        });
      } else {
        toast?.error?.(res.error || 'Failed to post requirement. Please try again.');
      }
    } catch (err) {
      console.error('Error submitting demand:', err);
      toast?.error?.('An unexpected error occurred. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!formData.product || !formData.qtyKg) {
      setErrors({
        product: !formData.product ? 'Select a product' : '',
        qtyKg: !formData.qtyKg ? 'Enter estimated quantity' : '',
      });
      toast?.warning?.('Please provide at least the product and quantity to save draft');
      return;
    }

    setSavingDraft(true);
    try {
      // Persist draft to localStorage for quick restore
      localStorage.setItem('farmdirect_demand_draft', JSON.stringify(formData));
      await new Promise((resolve) => setTimeout(resolve, 500));
      toast?.success?.('Draft saved locally! You can complete it anytime.');
    } catch (err) {
      toast?.error?.('Could not save draft');
    } finally {
      setSavingDraft(false);
    }
  };

  const selectedBenchmark = PRICE_BENCHMARKS[formData.product] || { avg: 35, min: 25, max: 45 };
  const estimatedTotal = Number(formData.qtyKg) * Number(formData.maxPricePerKg) || 0;

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      {/* Header with back button */}
      <div className="flex items-center justify-between">
        <Link
          to="/bulk/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-farm-700 transition-colors"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Bulk Dashboard
        </Link>
        <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
          Direct Farm Procurement
        </span>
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
                Bulk buyers must complete profile details and verify Aadhaar, PAN, or Driver's License via OTP before posting procurement demands or ordering produce.
                {completeness.missingFields.length > 0 && (
                  <span className="font-semibold block mt-1">
                    Missing: {completeness.missingFields.join(', ')}
                  </span>
                )}
              </p>
            </div>
          </div>
          <Link
            to="/bulk/profile"
            className="shrink-0 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
          >
            <IdentificationIcon className="w-4 h-4" />
            Verify Profile Now
          </Link>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Banner Top */}
        <div className="bg-gradient-to-r from-farm-800 via-farm-700 to-emerald-800 p-6 sm:p-8 text-white">
          <div className="flex items-center gap-3">
            <span className="text-3xl sm:text-4xl">📢</span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Post Requirement 📢
              </h1>
              <p className="text-farm-100 text-xs sm:text-sm mt-1">
                Specify your bulk produce demand to auto-match with vetted farmers in your regional supply network.
              </p>
            </div>
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Product / Commodity Input (Typeable & Selectable) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="product" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Product / Commodity <span className="text-red-500">*</span>
                </label>
                <span className="text-[11px] text-farm-700 font-medium bg-farm-50 px-2 py-0.5 rounded-md border border-farm-200">
                  Type or pick from list
                </span>
              </div>
              <input
                id="product"
                name="product"
                list="bulk-produce-suggestions"
                type="text"
                value={formData.product}
                onChange={handleChange}
                placeholder="Type or pick produce (e.g. Potato, Tomato, Dragonfruit)"
                className={`w-full px-4 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                  errors.product ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
                required
              />
              <datalist id="bulk-produce-suggestions">
                {productOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </datalist>

              {/* Quick Pick Produce Chips (From live farmer produce) */}
              {productOptions.length > 0 && (
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Available Produce:</span>
                  {productOptions.slice(0, 8).map((quickName) => (
                    <button
                      key={quickName}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, product: quickName }))}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                        formData.product.toLowerCase() === quickName.toLowerCase()
                          ? 'bg-farm-600 text-white border-farm-700 font-semibold shadow-xs'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-farm-300 hover:bg-farm-50/60'
                      }`}
                    >
                      {quickName}
                    </button>
                  ))}
                </div>
              )}
              {errors.product && (
                <p className="mt-1 text-xs text-red-500 font-medium">{errors.product}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Regional APMC Mandi Benchmark: Avg {formatCurrency(selectedBenchmark.avg)}/kg (₹{selectedBenchmark.min} - ₹{selectedBenchmark.max})
              </p>
            </div>

            {/* Buyer Category */}
            <div>
              <label htmlFor="buyerType" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Buyer Category <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  id="buyerType"
                  name="buyerType"
                  value={formData.buyerType}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                    errors.buyerType ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                >
                  {BUYER_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              {errors.buyerType && (
                <p className="mt-1 text-xs text-red-500 font-medium">{errors.buyerType}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Helps farmers and field officers prioritize standard food-grade packing.
              </p>
            </div>

            {/* Quantity Required (kg) */}
            <div>
              <label htmlFor="qtyKg" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Quantity Required (kg) <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  id="qtyKg"
                  name="qtyKg"
                  min="1"
                  step="1"
                  placeholder="e.g. 150"
                  value={formData.qtyKg}
                  onChange={handleChange}
                  className={`w-full pl-4 pr-12 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                    errors.qtyKg ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                  }`}
                />
                <span className="absolute right-4 top-3.5 text-xs font-bold text-slate-400">
                  KG
                </span>
              </div>
              {errors.qtyKg && (
                <p className="mt-1 text-xs text-red-500 font-medium">{errors.qtyKg}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                For quantities &gt; 500 kg, multi-farmer smart aggregation is automatically applied.
              </p>
            </div>

            {/* Target Price Range per kg (₹) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Target Price Range per kg (₹) <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="relative">
                  <span className="absolute left-3 top-3.5 text-xs font-bold text-slate-400">
                    Min ₹
                  </span>
                  <input
                    type="number"
                    id="minPricePerKg"
                    name="minPricePerKg"
                    min="1"
                    step="0.5"
                    placeholder={`e.g. ${selectedBenchmark.min}`}
                    value={formData.minPricePerKg}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-3 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                      errors.minPricePerKg ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                  />
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-3.5 text-xs font-bold text-slate-400">
                    Max ₹
                  </span>
                  <input
                    type="number"
                    id="maxPricePerKg"
                    name="maxPricePerKg"
                    min="1"
                    step="0.5"
                    placeholder={`e.g. ${selectedBenchmark.max}`}
                    value={formData.maxPricePerKg}
                    onChange={handleChange}
                    className={`w-full pl-12 pr-3 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                      errors.maxPricePerKg ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                    }`}
                  />
                </div>
              </div>
              {(formData.minPricePerKg || formData.maxPricePerKg) && (
                <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-farm-50 text-farm-800 text-xs font-bold border border-farm-200">
                  <span>Target Range:</span>
                  <span>₹{formData.minPricePerKg || '0'} – ₹{formData.maxPricePerKg || '0'} / kg</span>
                </div>
              )}
              {(errors.minPricePerKg || errors.maxPricePerKg) && (
                <p className="mt-1 text-xs text-red-500 font-medium">
                  {errors.minPricePerKg || errors.maxPricePerKg}
                </p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Enter your acceptable buying price range. Farmers within this ceiling will match your requirement.
              </p>
            </div>

            {/* Required By Date */}
            <div>
              <label htmlFor="requiredBy" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Required By Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                id="requiredBy"
                name="requiredBy"
                value={formData.requiredBy}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                  errors.requiredBy ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
              />
              {errors.requiredBy && (
                <p className="mt-1 text-xs text-red-500 font-medium">{errors.requiredBy}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Farmers ensure harvest slot timing matches your target delivery date.
              </p>
            </div>

            {/* Delivery Location */}
            <div>
              <label htmlFor="buyerLocation" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Delivery Location (Bhimavaram & Surroundings) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="buyerLocation"
                name="buyerLocation"
                value={formData.buyerLocation}
                onChange={handleChange}
                placeholder="e.g. Near Old Bus Stand, Bhimavaram - 534201"
                className={`w-full px-4 py-3 rounded-xl border text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all ${
                  errors.buyerLocation ? 'border-red-400 bg-red-50/30' : 'border-slate-300 bg-white hover:border-slate-400'
                }`}
              />
              {errors.buyerLocation && (
                <p className="mt-1 text-xs text-red-500 font-medium">{errors.buyerLocation}</p>
              )}
              <p className="mt-1.5 text-[11px] text-slate-500">
                Used to compute radial distances and grouped EV logistics routes.
              </p>
            </div>
          </div>

          {/* Special Notes (textarea) */}
          <div>
            <label htmlFor="notes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Special Quality Notes & Preferences (Optional)
            </label>
            <textarea
              id="notes"
              name="notes"
              rows="3"
              placeholder="e.g. Require firm ripe tomatoes in 25kg plastic crates. Morning 7 AM kitchen delivery preferred."
              value={formData.notes}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-slate-300 bg-white hover:border-slate-400 text-sm font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all"
            ></textarea>
            <p className="mt-1.5 text-[11px] text-slate-500">
              Specify ripeness, preferred grading, or crate packaging specifications.
            </p>
          </div>

          {/* Procurement Budget Summary Box */}
          {estimatedTotal > 0 && (
            <div className="bg-farm-50/80 border border-farm-200 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-farm-100 text-farm-800 rounded-xl">
                  <ScaleIcon className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-farm-900">
                    Estimated Procurement Budget
                  </h4>
                  <p className="text-xs text-farm-700">
                    {formData.qtyKg} kg {formData.product} at max {formatCurrency(formData.maxPricePerKg)}/kg
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xl sm:text-2xl font-black text-farm-900">
                  {formatCurrency(estimatedTotal)}
                </span>
                <span className="block text-[11px] text-farm-700">
                  Excludes pooled delivery (~₹2.5/kg)
                </span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              disabled={submitting || savingDraft}
              onClick={handleSaveDraft}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2"
            >
              {savingDraft ? (
                <>
                  <LoadingSpinner size="sm" color="text-slate-600" />
                  Saving...
                </>
              ) : (
                <>
                  <BookmarkIcon className="w-4 h-4" />
                  Save Draft
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={submitting || savingDraft}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white font-bold text-sm shadow-md transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size="sm" color="text-white" />
                  Finding Matching Farmers...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5" />
                  Find Matching Farmers
                </>
              )}
            </button>
          </div>
        </form>
      </div>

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
                As per trade regulations and platform security protocols, bulk procurement buyers must fill in all required business and profile details and verify one Government ID (Aadhaar card, PAN card, or Driver's license) via OTP before posting procurement demands or ordering produce.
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
                to="/bulk/profile"
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white text-xs font-bold shadow-sm transition-colors text-center cursor-pointer flex items-center justify-center gap-1.5"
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
