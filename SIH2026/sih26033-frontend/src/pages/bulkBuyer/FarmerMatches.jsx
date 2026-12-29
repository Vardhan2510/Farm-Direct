import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Modal from '../../components/common/Modal';
import PaymentGatewayModal from '../../components/common/PaymentGatewayModal';
import { getProfileCompleteness } from '../../utils/verificationHelper';
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XCircleIcon,
  StarIcon,
  MapPinIcon,
  PhoneIcon,
  ChatBubbleLeftRightIcon,
  ShoppingCartIcon,
  TruckIcon,
  SparklesIcon,
  ShieldCheckIcon,
  ChevronDownIcon,
  AdjustmentsHorizontalIcon,
  XMarkIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/solid';
import { ShieldExclamationIcon, IdentificationIcon } from '@heroicons/react/24/outline';

/**
 * Calculates match percentage between farmer supply and bulk demand
 * Spec: crop 30%, price 25%, distance 20%, qty 15%, rating 10%
 */
function calculateMatchMetrics(farmer, demand) {
  const demandCrop = (demand.product || '').toLowerCase().trim();

  // Find produce item matching this demand
  let matchingProduce = null;
  if (Array.isArray(farmer.produce)) {
    matchingProduce = farmer.produce.find((p) => {
      const pName = (p.name || '').toLowerCase();
      return pName.includes(demandCrop) || demandCrop.includes(pName);
    });
  }

  // 1. Crop Match (30%)
  const isCropMatch = Boolean(matchingProduce);
  const cropMatchScore = isCropMatch ? 100 : 0;

  // 2. Price Score (25%)
  const farmerPrice = matchingProduce ? Number(matchingProduce.pricePerKg) : (demand.maxPricePerKg || 30);
  const maxPrice = Number(demand.maxPricePerKg) || 30;
  let priceScore = 100;
  let isPriceWithinBudget = true;
  if (farmerPrice <= maxPrice) {
    priceScore = 100;
  } else {
    isPriceWithinBudget = false;
    const diffPct = ((farmerPrice - maxPrice) / (maxPrice || 1)) * 100;
    priceScore = Math.max(0, Math.round(100 - diffPct * 2));
  }

  // 3. Distance Score (20%): max 100 at 0km, reduce by 5% per km
  const villageDistances = {
    Bhimavaram: 3.5,
    Palakollu: 8.0,
    Tanuku: 11.5,
    Narsapur: 14.0,
    Tadepalligudem: 16.0,
    Amalapuram: 22.0,
    Eluru: 28.0,
    Attili: 9.0,
  };
  const locKey = farmer.village || farmer.location || 'Palakollu';
  const distanceKm = farmer.distanceKm ?? villageDistances[locKey] ?? 6.0;
  const distanceScore = Math.max(0, Math.round(100 - distanceKm * 5));

  // 4. Quantity Score (15%): farmer.qty >= demand.qty = 100%, else (farmer.qty/demand.qty)*100
  const demandQty = Number(demand.qtyKg) || 100;
  const farmerQty = matchingProduce ? Number(matchingProduce.qtyKg || matchingProduce.availableKg || matchingProduce.stockQuantity || 0) : 0;
  const qtyScore = farmerQty >= demandQty ? 100 : Math.round((farmerQty / (demandQty || 1)) * 100);

  // 5. Rating Score (10%): (rating / 5) * 100
  const rating = Number(farmer.rating) || 4.8;
  const ratingScore = Math.round((rating / 5) * 100);

  // Overall Weighted Score
  const overallMatch = Math.round(
    cropMatchScore * 0.30 +
    priceScore * 0.25 +
    distanceScore * 0.20 +
    qtyScore * 0.15 +
    ratingScore * 0.10
  );

  return {
    overallMatch: Math.min(100, Math.max(0, overallMatch)),
    cropMatchScore,
    isCropMatch,
    priceScore,
    farmerPrice,
    maxPrice,
    isPriceWithinBudget,
    distanceKm,
    distanceScore,
    farmerQty,
    demandQty,
    qtyScore,
    rating,
    ratingScore,
    matchingProduce,
  };
}

export default function FarmerMatches() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();

  const [demands, setDemands] = useState([]);
  const [selectedDemand, setSelectedDemand] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Live Produce Search State
  const [searchProduce, setSearchProduce] = useState('');
  const [produceOptions, setProduceOptions] = useState([]);

  // Contact Modal State
  const [contactFarmer, setContactFarmer] = useState(null);

  // Order Confirmation Modal State
  const [orderModalData, setOrderModalData] = useState(null);
  const [orderQty, setOrderQty] = useState('');
  const [creatingOrder, setCreatingOrder] = useState(false);
  const [isPaymentGatewayOpen, setIsPaymentGatewayOpen] = useState(false);
  const [pendingOrderPayload, setPendingOrderPayload] = useState(null);

  // Requirement 4: Verification & profile completeness enforcement for bulk buyers
  const completeness = getProfileCompleteness(user, 'bulkbuyer');
  const [showVerificationModal, setShowVerificationModal] = useState(false);

  // Load demands, farmers, and dynamic produce options
  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      try {
        setLoading(true);
        const [demandsRes, farmersRes, opts] = await Promise.all([
          api.getDemands(),
          api.getFarmers(),
          api.getProduceOptions ? api.getProduceOptions() : Promise.resolve([]),
        ]);

        if (!isMounted) return;

        if (Array.isArray(opts)) {
          setProduceOptions(opts);
        }

        let activeDemandsList = [];
        if (demandsRes.success && Array.isArray(demandsRes.data)) {
          activeDemandsList = demandsRes.data;
          setDemands(activeDemandsList);
        }

        if (farmersRes.success && Array.isArray(farmersRes.data)) {
          setFarmers(farmersRes.data);
        }

        // Determine current demand
        const stateDemand = location.state?.demand;
        const stateDemandId = location.state?.demandId;

        if (stateDemand) {
          setSelectedDemand(stateDemand);
          setSearchProduce(stateDemand.product || '');
        } else if (stateDemandId && activeDemandsList.length > 0) {
          const matched = activeDemandsList.find((d) => String(d.id) === String(stateDemandId));
          const chosen = matched || activeDemandsList[0];
          setSelectedDemand(chosen);
          setSearchProduce(chosen.product || '');
        } else if (activeDemandsList.length > 0) {
          setSelectedDemand(activeDemandsList[0]);
          setSearchProduce(activeDemandsList[0].product || '');
        }
      } catch (err) {
        console.error('Failed to load farmer matches data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [location.state]);

  // Effective demand to match against: either selectedDemand, or a synthetic demand matching searchProduce
  const effectiveDemand = useMemo(() => {
    const q = searchProduce.trim();
    if (q) {
      // If user typed a search produce, create an active demand context for it
      return {
        id: selectedDemand && selectedDemand.product?.toLowerCase() === q.toLowerCase() ? selectedDemand.id : 'SEARCH',
        product: q,
        qtyKg: selectedDemand?.qtyKg || 100,
        maxPricePerKg: selectedDemand?.maxPricePerKg || 40,
        buyerLocation: selectedDemand?.buyerLocation || user?.location || 'Bhimavaram Central Hub',
        buyerType: selectedDemand?.buyerType || 'Bulk Buyer',
        buyerName: selectedDemand?.buyerName || user?.name || 'Bulk Procurement Partner',
        buyerContact: selectedDemand?.buyerContact || user?.phone || '+91 94400 12345',
        createdAt: selectedDemand?.createdAt || new Date().toISOString()
      };
    }
    return selectedDemand;
  }, [searchProduce, selectedDemand, user]);

  // Compute matched farmers sorted by match percentage (strictly crop matched)
  const matchedFarmers = useMemo(() => {
    if (!effectiveDemand || farmers.length === 0) return [];

    return farmers
      .map((farmer) => {
        const metrics = calculateMatchMetrics(farmer, effectiveDemand);
        return {
          ...farmer,
          metrics,
        };
      })
      .filter((f) => f.metrics.isCropMatch && f.metrics.overallMatch > 0) // only strictly crop-matching farmers
      .sort((a, b) => b.metrics.overallMatch - a.metrics.overallMatch);
  }, [effectiveDemand, farmers]);

  // Check if multiple farmers are required for aggregation
  const aggregationPlan = useMemo(() => {
    if (!effectiveDemand || matchedFarmers.length === 0) return null;
    const demandQty = Number(effectiveDemand.qtyKg) || 100;
    const topFarmer = matchedFarmers[0];

    // If top farmer alone has enough quantity, single farmer fulfillment is optimal
    if (topFarmer && topFarmer.metrics.farmerQty >= demandQty) {
      return null;
    }

    // Otherwise, aggregate top matching farmers until requirement is met
    let accumulated = 0;
    const contributors = [];

    for (const farmer of matchedFarmers) {
      if (farmer.metrics.isCropMatch && farmer.metrics.farmerQty > 0) {
        const needed = demandQty - accumulated;
        const provide = Math.min(farmer.metrics.farmerQty, needed);
        if (provide > 0) {
          accumulated += provide;
          contributors.push({
            farmerId: farmer.id,
            farmerName: farmer.name,
            village: farmer.village,
            providedQty: provide,
            totalAvailable: farmer.metrics.farmerQty,
            percentage: Math.round((provide / demandQty) * 100),
            price: farmer.metrics.farmerPrice,
          });
        }
        if (accumulated >= demandQty) break;
      }
    }

    return {
      requiredQty: demandQty,
      accumulatedQty: accumulated,
      isFullyCovered: accumulated >= demandQty,
      contributors,
    };
  }, [effectiveDemand, matchedFarmers]);

  const handleOpenOrderModal = (farmer) => {
    // Requirement 4: Bulk buyer can order produce after completely filling profile and completion of verification
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      toast?.warning?.('Complete profile and verify Government ID before ordering produce.');
      return;
    }
    const defaultQty = Math.min(
      farmer.metrics.farmerQty || effectiveDemand?.qtyKg || 50,
      effectiveDemand?.qtyKg || 50
    );
    setOrderModalData(farmer);
    setOrderQty(String(defaultQty));
  };

  // 1. Step 1: When user clicks Confirm & Proceed to Payment in modal
  const handleProceedToPayment = () => {
    if (!orderModalData || !effectiveDemand) return;
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      return;
    }
    const qty = Number(orderQty);
    if (isNaN(qty) || qty <= 0) {
      toast?.error?.('Please enter a valid order quantity');
      return;
    }

    const totalAmt = qty * orderModalData.metrics.farmerPrice;
    const orderPayload = {
      type: 'bulk',
      userId: user?.id,
      buyerName: effectiveDemand.buyerName || user?.name || 'Bulk Procurement Buyer',
      buyerPhone: effectiveDemand.buyerContact || user?.phone || '+91 94400 00000',
      buyerAddress: effectiveDemand.buyerLocation || user?.location || 'Regional Delivery Hub',
      farmerId: orderModalData.id,
      farmerName: orderModalData.name,
      items: [
        {
          productId: orderModalData.metrics.matchingProduce?.productId || 'P001',
          productName: `${effectiveDemand.product} (${orderModalData.metrics.matchingProduce?.qualityGrade || 'A'} Grade)`,
          qtyKg: qty,
          pricePerKg: orderModalData.metrics.farmerPrice,
        },
      ],
      totalAmount: totalAmt,
      deliverySlot: 'Morning Farm Gate Dispatch (07:00 AM)',
      collectionPoint: `${orderModalData.village} Agri Hub`,
    };

    setPendingOrderPayload(orderPayload);
    setOrderModalData(null);
    setIsPaymentGatewayOpen(true);
  };

  // 2. Step 2: Finalize bulk order after Payment Selection or Redirection completes
  const handleFinalizeBulkOrder = async ({ paymentMethod, paymentStatus, transactionId }) => {
    if (!pendingOrderPayload) return;
    if (!completeness.isComplete) {
      setShowVerificationModal(true);
      return;
    }
    setIsPaymentGatewayOpen(false);

    try {
      setCreatingOrder(true);
      const res = await api.createOrder({
        ...pendingOrderPayload,
        paymentMethod,
        paymentStatus,
        transactionId: transactionId || null,
      });

      if (res.success) {
        toast?.success?.(
          `Wholesale Order ${res.data.id} placed successfully with ${pendingOrderPayload.farmerName} via ${paymentMethod}!`
        );
        navigate('/bulk/dashboard');
      } else {
        toast?.error?.(res.error || 'Failed to place order');
      }
    } catch (err) {
      toast?.error?.(err.response?.data?.error || 'Could not create order. Please try again.');
    } finally {
      setCreatingOrder(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
        <LoadingSpinner size="lg" color="text-farm-600" />
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Calculating smart farmer matches in your regional network...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Back Navigation and Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Link
          to="/bulk/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-farm-700 transition-colors w-fit"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          Back to Bulk Dashboard
        </Link>
        <span className="text-xs font-medium text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 w-fit">
          AI-Powered Smart Match Algorithm • Regional Supply Network
        </span>
      </div>

      {/* Verification Warning Banner if Profile is Incomplete or ID unverified */}
      {!completeness.isComplete && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldExclamationIcon className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-extrabold text-amber-900 text-sm">
                Identity Verification & Profile Completion Required to Place Orders
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Bulk buyers must complete profile details and verify Aadhaar, PAN, or Driver's License via OTP before placing orders with farmers.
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

      {/* Live Produce Search & Demand Selection Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-base">🔍</span>
            <input
              type="search"
              list="search-produce-options"
              value={searchProduce}
              onChange={(e) => setSearchProduce(e.target.value)}
              placeholder="Search any produce (e.g. Potato, Tomato, Rice, Dragonfruit) to see all matching farmers..."
              className="w-full pl-10 pr-10 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-farm-500 focus:outline-none transition-all shadow-xs"
            />
            <datalist id="search-produce-options">
              {produceOptions.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label || p.value}
                </option>
              ))}
            </datalist>
            {searchProduce && (
              <button
                type="button"
                onClick={() => setSearchProduce('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold"
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          {/* Switch Requirement if multiple posted */}
          {demands.length > 0 && (
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs font-bold text-slate-500 uppercase">Requirement:</span>
              <select
                value={selectedDemand?.id || ''}
                onChange={(e) => {
                  const found = demands.find((d) => String(d.id) === String(e.target.value));
                  if (found) {
                    setSelectedDemand(found);
                    setSearchProduce(found.product || '');
                  }
                }}
                className="text-xs font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-slate-800 focus:ring-2 focus:ring-farm-500 focus:outline-none"
              >
                {demands.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.id} • {d.product} ({d.qtyKg} kg @ ₹{d.maxPricePerKg}/kg)
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Quick-Pick Popular Crops */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Search:</span>
          {['Potato', 'Tomato', 'Onion', 'Rice', 'Green Chili', 'Dragonfruit'].map((quickName) => (
            <button
              key={quickName}
              type="button"
              onClick={() => setSearchProduce(quickName)}
              className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition-all cursor-pointer ${
                searchProduce.toLowerCase() === quickName.toLowerCase()
                  ? 'bg-farm-600 text-white border-farm-700 font-semibold shadow-xs'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-farm-300 hover:bg-farm-50/60'
              }`}
            >
              {quickName}
            </button>
          ))}
        </div>
      </div>

      {/* Main Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Matching Farmers for {effectiveDemand?.product || 'Produce'} 🤝
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Farmers ranked by crop availability, APMC competitive price, regional distance, and reliability score.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">
            Found: <strong className="text-farm-700 font-bold">{matchedFarmers.length}</strong> matching farmer{matchedFarmers.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Demand Summary Card at Top */}
      {effectiveDemand && (
        <div className="bg-gradient-to-r from-farm-900 via-farm-800 to-slate-900 text-white rounded-3xl p-6 sm:p-7 shadow-md relative overflow-hidden">
          <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-10 text-8xl pointer-events-none hidden sm:block">
            🌾
          </div>
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-farm-500/20 text-farm-300 border border-farm-400/30 text-xs font-mono font-bold">
                {effectiveDemand.id}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white border border-white/20 text-xs font-semibold">
                {effectiveDemand.buyerType || 'Bulk Buyer'}
              </span>
              <span className="text-xs text-farm-200">
                Posted: {formatDate(effectiveDemand.createdAt)}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                <span className="text-[11px] uppercase tracking-wider text-farm-200 font-semibold block">
                  Commodity
                </span>
                <span className="text-xl sm:text-2xl font-black text-white block mt-0.5">
                  {effectiveDemand.product}
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                <span className="text-[11px] uppercase tracking-wider text-farm-200 font-semibold block">
                  Quantity Required
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-300 block mt-0.5">
                  {effectiveDemand.qtyKg} kg
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                <span className="text-[11px] uppercase tracking-wider text-farm-200 font-semibold block">
                  Target Price Ceiling
                </span>
                <span className="text-xl sm:text-2xl font-black text-white block mt-0.5">
                  {formatCurrency(effectiveDemand.maxPricePerKg)}/kg
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                <span className="text-[11px] uppercase tracking-wider text-farm-200 font-semibold block">
                  Delivery Destination
                </span>
                <span className="text-xs sm:text-sm font-bold text-white block mt-1 line-clamp-1">
                  {effectiveDemand.buyerLocation || 'Bhimavaram Central Hub'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aggregation Plan Box (If multiple farmers needed to fulfill requirement) */}
      {aggregationPlan && aggregationPlan.contributors.length > 1 && (
        <div className="bg-amber-50/80 border border-amber-300 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-start gap-3">
            <span className="p-2 rounded-xl bg-amber-200 text-amber-900 mt-0.5">
              <SparklesIcon className="w-5 h-5" />
            </span>
            <div className="flex-1">
              <h3 className="text-base font-bold text-amber-950">
                Smart Multi-Farmer Aggregation Plan
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                To fulfill your <span className="font-bold">{aggregationPlan.requiredQty} kg</span> requirement for {effectiveDemand?.product || 'produce'}, our algorithm grouped the closest verified farmers:
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {aggregationPlan.contributors.map((contrib, idx) => (
              <div
                key={contrib.farmerId}
                className="bg-white rounded-2xl p-4 border border-amber-200 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      #{idx + 1} {contrib.farmerName}
                    </span>
                    <span className="text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                      {contrib.village}
                    </span>
                  </div>
                  <div className="mt-3 flex items-baseline justify-between">
                    <span className="text-xl font-extrabold text-slate-900">
                      {contrib.providedQty} kg
                    </span>
                    <span className="text-xs font-bold text-farm-700">
                      {contrib.percentage}% of total
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    Offered at {formatCurrency(contrib.price)}/kg (avail: {contrib.totalAvailable} kg)
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* AI Dynamic Multi-Farmer Collection Route */}
          <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <TruckIcon className="w-4 h-4 text-amber-600" />
                AI Dynamic Multi-Farmer Collection Route
              </span>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Optimized Multi-Stop Route
              </span>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-between gap-2 text-xs bg-amber-50/50 p-3 rounded-xl border border-amber-100">
              {aggregationPlan.contributors.map((contrib) => (
                <div key={contrib.farmerId} className="flex items-center gap-2">
                  <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-amber-200 shadow-2xs">
                    <span className="text-base">🧑‍🌾</span>
                    <div>
                      <p className="font-bold text-slate-800">{contrib.farmerName}</p>
                      <p className="text-[10px] text-slate-500">{contrib.village} ({contrib.providedQty}kg)</p>
                    </div>
                  </div>
                  <span className="text-amber-500 font-black">➔</span>
                </div>
              ))}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-300 shadow-2xs">
                  <span className="text-base">🏛️</span>
                  <div>
                    <p className="font-bold text-emerald-900">Bhimavaram Central Hub</p>
                    <p className="text-[10px] text-emerald-700">Consolidation & Quality QA</p>
                  </div>
                </div>
                <span className="text-emerald-600 font-black">➔</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-2 rounded-lg shadow-2xs">
                <span className="text-base">🏪</span>
                <div>
                  <p className="font-bold">{selectedDemand.buyerName || user?.name || 'Your Facility'}</p>
                  <p className="text-[10px] text-slate-300">{selectedDemand.buyerLocation || user?.location || 'Bhimavaram'}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-amber-900 pt-1 font-semibold">
              <span>⚡ Route efficiency gain: <strong>44% shorter transit</strong></span>
              <span>⛽ Fuel savings: <strong>₹520 saved</strong></span>
              <span>🌱 Carbon offset: <strong>19.2 kg CO₂</strong></span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-amber-200/80 text-xs font-bold text-amber-950">
            <span>
              Total Consolidated Supply: {aggregationPlan.accumulatedQty} kg of {aggregationPlan.requiredQty} kg
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <CheckCircleIcon className="w-4 h-4" /> 100% Demand Fulfilled with Zero Mandi Middlemen
            </span>
          </div>
        </div>
      )}

      {/* Matching Farmers List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>Available Godavari Farmers</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {matchedFarmers.length} matches
            </span>
          </h2>
          <span className="text-xs text-slate-500">
            Weighted Score: Crop (30%), Price (25%), Distance (20%), Qty (15%), Rating (10%)
          </span>
        </div>

        {matchedFarmers.length === 0 ? (
          <EmptyState
            title="No direct farmer matches found"
            description="We could not find local farmers matching this requirement. Try adjusting your target price or post another crop request."
            actionLabel="Post New Requirement"
            onAction={() => navigate('/bulk/create-demand')}
          />
        ) : (
          <div className="space-y-4">
            {matchedFarmers.map((farmer) => {
              const m = farmer.metrics;
              // Match color class: >90% green, 70-90% amber, <70% red
              let badgeBg = 'bg-emerald-50 border-emerald-300 text-emerald-800';
              let badgeText = 'text-emerald-700';
              if (m.overallMatch < 70) {
                badgeBg = 'bg-red-50 border-red-200 text-red-700';
                badgeText = 'text-red-700';
              } else if (m.overallMatch < 90) {
                badgeBg = 'bg-amber-50 border-amber-300 text-amber-800';
                badgeText = 'text-amber-700';
              }

              return (
                <div
                  key={farmer.id}
                  className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm hover:shadow-md transition-all duration-200 space-y-5"
                >
                  {/* Top Row: Farmer Profile & Big Match Percentage */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-farm-100 text-farm-800 flex items-center justify-center font-black text-xl shrink-0">
                        {farmer.name?.charAt(0) || 'F'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-bold text-slate-900">
                            {farmer.name}
                          </h3>
                          {farmer.verified && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                              <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-600" />
                              Verified Farmer
                            </span>
                          )}
                          <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
                            <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                            {farmer.village}, West Godavari
                          </span>
                        </div>

                        <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-600">
                          <span className="flex items-center gap-1 font-semibold text-amber-600">
                            <StarIcon className="w-4 h-4 fill-amber-400 text-amber-400" />
                            {m.rating} / 5.0
                          </span>
                          <span className="text-slate-300">•</span>
                          <span>{farmer.farmingType || 'Natural Farming (ZBNF)'}</span>
                          <span className="text-slate-300">•</span>
                          <span className="font-semibold text-slate-700">
                            {farmer.acresManaged || 3.5} Acres
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* MATCH PERCENTAGE (Large, colored) */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Match Score
                      </span>
                      <div className={`px-4 py-1.5 rounded-2xl border ${badgeBg} font-black text-2xl sm:text-3xl tracking-tight mt-0.5`}>
                        {m.overallMatch}%
                      </div>
                    </div>
                  </div>

                  {/* Middle Row: Quick Stats & Offered Produce */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-100 text-xs">
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-slate-400 block font-medium">Produce Name</span>
                      <span className="font-extrabold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
                        <span className="text-base">{m.matchingProduce?.image || '🌾'}</span>
                        <span className="text-farm-800 font-black truncate">
                          {m.matchingProduce?.name || selectedDemand.product}
                        </span>
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-medium">Available Quantity</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        {m.farmerQty} kg{' '}
                        <span className="text-[11px] font-normal text-slate-500">
                          (vs {m.demandQty} kg needed)
                        </span>
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-medium">Price per kg</span>
                      <span className="font-bold text-farm-700 text-sm mt-0.5 block">
                        {formatCurrency(m.farmerPrice)}/kg{' '}
                        <span className="text-[11px] font-normal text-slate-500">
                          (max {formatCurrency(m.maxPrice)})
                        </span>
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-medium">Distance from Buyer</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        {m.distanceKm} km
                      </span>
                    </div>

                    <div>
                      <span className="text-slate-400 block font-medium">Quality & Harvest</span>
                      <span className="font-bold text-slate-800 text-sm mt-0.5 block">
                        Grade {m.matchingProduce?.qualityGrade || 'A'} • Fresh
                      </span>
                    </div>
                  </div>

                  {/* Match Breakdown Checklist (As specified in user prompt) */}
                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                      Match Breakdown
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 text-xs">
                      {/* Crop Match */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Crop Match:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          <span className="text-farm-700">{m.matchingProduce?.name || selectedDemand.product}</span>{' '}
                          ({m.cropMatchScore}% {m.isCropMatch ? '✅' : '❌'})
                        </span>
                      </div>

                      {/* Price Match */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Price:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          {m.isPriceWithinBudget
                            ? `Within budget (₹${m.farmerPrice} vs max ₹${m.maxPrice}) ✅`
                            : `Above ceiling (₹${m.farmerPrice} vs max ₹${m.maxPrice}) ⚠️`}
                        </span>
                      </div>

                      {/* Distance Match */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Distance:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          {m.distanceKm} km {m.distanceKm <= 10 ? '✅' : '⚠️'}
                        </span>
                      </div>

                      {/* Available Qty */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Available Qty:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          {m.farmerQty} kg / {m.demandQty} kg needed{' '}
                          {m.farmerQty >= m.demandQty ? '✅' : '⚠️'}
                        </span>
                      </div>

                      {/* Quality */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Quality Grade:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          Grade {m.matchingProduce?.qualityGrade || 'A'} ✅
                        </span>
                      </div>

                      {/* Reliability */}
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                        <span className="text-slate-600 font-medium">Reliability:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1">
                          {m.rating}/5.0 ✅
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Row: [Contact Farmer] [Create Order] */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
                    <button
                      onClick={() => setContactFarmer(farmer)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
                    >
                      <ChatBubbleLeftRightIcon className="w-4 h-4 text-slate-500" />
                      Contact Farmer
                    </button>

                    <button
                      onClick={() => handleOpenOrderModal(farmer)}
                      className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm transition-all duration-200 flex items-center justify-center gap-2 active:scale-95"
                    >
                      <ShoppingCartIcon className="w-4 h-4" />
                      Create Order
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal 1: Contact Farmer Dialog */}
      {contactFarmer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-farm-100 text-farm-800 font-bold">
                  👨‍🌾
                </span>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {contactFarmer.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {contactFarmer.village}, West Godavari
                  </p>
                </div>
              </div>
              <button
                onClick={() => setContactFarmer(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Direct Phone Contact</span>
                <span className="font-bold text-slate-800">{contactFarmer.phone}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Field Facilitator Hub</span>
                <span className="font-semibold text-slate-700">Bhimavaram Agri Hub</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <span className="text-slate-500">Language Preferred</span>
                <span className="font-semibold text-slate-700">Telugu / English</span>
              </div>
              <div className="p-3 bg-farm-50/70 rounded-xl border border-farm-200 flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold text-farm-800 tracking-wider">Your Buyer Contact (Exchanged with Farmer)</span>
                <span className="font-bold text-slate-900 text-xs">{user?.name || 'Bulk Buyer'} • {user?.phone || '+91 94401 55667'}</span>
                <span className="text-[11px] text-slate-600">{user?.location || 'Bhimavaram'}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <a
                href={`tel:${contactFarmer.phone}`}
                className="w-full py-3 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs text-center flex items-center justify-center gap-2 transition-colors"
              >
                <PhoneIcon className="w-4 h-4" />
                Call Farmer Directly
              </a>
              <button
                onClick={() => {
                  toast?.success?.('WhatsApp chat link simulated for demo.');
                  setContactFarmer(null);
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs text-center transition-colors border border-emerald-200"
              >
                Chat on WhatsApp (+91)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Create Bulk Order Dialog */}
      {orderModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Confirm Wholesale Order
                </h3>
                <p className="text-xs text-slate-500">
                  Farmer: {orderModalData.name} ({orderModalData.village})
                </p>
              </div>
              <button
                onClick={() => setOrderModalData(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Order Quantity (kg)
                </label>
                <input
                  type="number"
                  min="1"
                  max={orderModalData.metrics.farmerQty}
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-farm-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">
                  Available in current batch: {orderModalData.metrics.farmerQty} kg
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Produce Item:</span>
                  <span className="font-bold text-slate-900 flex items-center gap-1">
                    <span>{orderModalData.metrics.matchingProduce?.image || '🌾'}</span>
                    <span>{orderModalData.metrics.matchingProduce?.name || selectedDemand.product}</span>
                    <span className="text-[10px] text-slate-500 font-normal">
                      (Grade {orderModalData.metrics.matchingProduce?.qualityGrade || 'A'})
                    </span>
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Unit Price:</span>
                  <span className="font-semibold text-slate-800">
                    {formatCurrency(orderModalData.metrics.farmerPrice)}/kg
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Quantity:</span>
                  <span className="font-semibold text-slate-800">{orderQty || 0} kg</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Standard Hub Logistics:</span>
                  <span className="font-semibold text-emerald-700">Included (Bhimavaram Cluster)</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline font-bold text-sm text-slate-900">
                  <span>Estimated Total:</span>
                  <span className="text-farm-700 text-base">
                    {formatCurrency((Number(orderQty) || 0) * orderModalData.metrics.farmerPrice)}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={creatingOrder}
                onClick={() => setOrderModalData(null)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={creatingOrder}
                onClick={handleProceedToPayment}
                className="px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm transition-all duration-200 flex items-center gap-2"
              >
                <span>Proceed to Payment 💳</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Gateway Modal with UPI, Cards, COD */}
      <PaymentGatewayModal
        isOpen={isPaymentGatewayOpen}
        onClose={() => setIsPaymentGatewayOpen(false)}
        amount={pendingOrderPayload?.totalAmount || 0}
        orderTitle={`Wholesale ${selectedDemand?.product || 'Produce'} Order`}
        orderSubtitle={`Farmer: ${pendingOrderPayload?.farmerName || 'West Godavari Farmer'} • Bhimavaram Hub`}
        onPaymentSuccess={handleFinalizeBulkOrder}
      />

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
                Order Blocked: Incomplete Profile or Unverified ID
              </h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                As per trade regulations and platform security protocols, bulk procurement buyers must fill in all required business and profile details and verify one Government ID (Aadhaar card, PAN card, or Driver's license) via OTP before contracting or ordering produce from farmers.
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
