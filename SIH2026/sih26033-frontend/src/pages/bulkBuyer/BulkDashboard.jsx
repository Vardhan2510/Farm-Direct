import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { submitFeedback } from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import PaymentGatewayModal from '../../components/common/PaymentGatewayModal';
import {
  DocumentTextIcon,
  UsersIcon,
  CurrencyRupeeIcon,
  PlusIcon,
  ArrowRightIcon,
  EyeIcon,
  BuildingStorefrontIcon,
  ClockIcon,
  MapPinIcon,
  ChevronRightIcon,
  TruckIcon,
  CheckCircleIcon,
  MagnifyingGlassIcon,
  PhoneIcon,
} from '@heroicons/react/24/outline';

const TRACKING_STEPS = [
  { id: 'placed', title: 'Order Placed', matchKeys: ['placed'] },
  { id: 'confirmed', title: 'Order Confirmed', matchKeys: ['confirmed'] },
  { id: 'farmers_matched', title: 'Farmers Matched', matchKeys: ['farmers matched', 'matched', 'farmersmatched'] },
  { id: 'route_optimized', title: 'Route Optimized', matchKeys: ['route optimized', 'routeoptimized'] },
  { id: 'pickup_in_progress', title: 'Pickup in Progress', matchKeys: ['pickup in progress', 'pickupinprogress', 'in transit'] },
  { id: 'out_for_delivery', title: 'Out for Delivery', matchKeys: ['out for delivery', 'outfordelivery'] },
  { id: 'delivered', title: 'Delivered', matchKeys: ['delivered', 'completed'] },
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

const getStepIndex = (status) => {
  const norm = (status || '').toLowerCase().replace(/[\s-_]/g, '');
  for (let i = TRACKING_STEPS.length - 1; i >= 0; i--) {
    const keys = TRACKING_STEPS[i].matchKeys.map((k) => k.replace(/[\s-_]/g, ''));
    if (keys.includes(norm)) {
      return i;
    }
  }
  return 0;
};

/**
 * BulkDashboard Component
 * Central control center for institutional and wholesale buyers in Bhimavaram cluster.
 */
export default function BulkDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [demands, setDemands] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // Tracking and payment options state for bulk orders
  const [expandedTracking, setExpandedTracking] = useState({});
  const [paymentSelections, setPaymentSelections] = useState({});
  const [payingOrder, setPayingOrder] = useState(null);

  const toggleTracking = (orderId) => {
    setExpandedTracking((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleSelectPaymentMethod = (orderId, method) => {
    setPaymentSelections((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        method,
      },
    }));
  };

  const handleConfirmPayment = (order) => {
    const currentMethod = paymentSelections[order.id]?.method || 'UPI';
    if (currentMethod === 'COD') {
      // Directly confirm Cash on Delivery
      setPaymentSelections((prev) => ({
        ...prev,
        [order.id]: {
          method: 'COD',
          confirmed: true,
        },
      }));
    } else {
      // For UPI or Card, redirect to payment gateway platform
      setPayingOrder(order);
    }
  };

  const handlePayingOrderSuccess = ({ paymentMethod, paymentStatus, transactionId }) => {
    if (!payingOrder) return;
    const orderId = payingOrder.id;

    setPaymentSelections((prev) => ({
      ...prev,
      [orderId]: {
        method: paymentMethod,
        confirmed: true,
        transactionId,
      },
    }));

    // Update local order list payment status
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'Paid', paymentMethod } : o))
    );

    setPayingOrder(null);
  };

  // Ratings per farmer state for completed orders
  const [farmerRatings, setFarmerRatings] = useState({
    'Ravi Kumar': {
      rating: 5,
      qualityRating: 5,
      freshnessRating: 5,
      packagingRating: 4,
      comment: '',
      submitted: false,
    },
    'Suresh Verma': {
      rating: 4,
      qualityRating: 4,
      freshnessRating: 4,
      packagingRating: 4,
      comment: '',
      submitted: false,
    },
    'Lakshmi Devi': {
      rating: 5,
      qualityRating: 5,
      freshnessRating: 5,
      packagingRating: 5,
      comment: '',
      submitted: false,
    },
  });

  const [submittingFeedback, setSubmittingFeedback] = useState({});

  const isDemo = Boolean(user?.email?.includes('freshmart'));
  const deliveredOrders = useMemo(() => {
    return orders.filter((o) => (o.status || '').toLowerCase() === 'delivered');
  }, [orders]);

  const mockReviewOrders = [
    {
      farmerId: 'F001',
      farmerName: 'Ravi Kumar',
      produce: 'Tomato 50kg',
      orderId: 'ORD003',
      date: '02 Sep 2026',
    },
    {
      farmerId: 'F002',
      farmerName: 'Suresh Verma',
      produce: 'Rice 200kg',
      orderId: 'ORD005',
      date: '01 Sep 2026',
    },
    {
      farmerId: 'F003',
      farmerName: 'Lakshmi Devi',
      produce: 'Tomato 80kg',
      orderId: 'ORD008',
      date: '30 Aug 2026',
    },
  ];

  // Derived list of reviewable / delivered orders
  const reviewOrders = useMemo(() => {
    if (deliveredOrders.length > 0) {
      return deliveredOrders.map((o) => ({
        orderId: o.id,
        farmerId: o.farmerId,
        farmerName: o.farmerName,
        produce: o.items?.map((it) => `${it.productName || it.name} (${it.qtyKg || it.quantity}kg)`).join(', ') || 'Produce Batch',
        date: formatDateTime(o.createdAt),
      }));
    }
    // Only demo account falls back to mock review orders if no delivered orders exist
    if (isDemo && orders.length === 0) {
      return mockReviewOrders;
    }
    return [];
  }, [deliveredOrders, isDemo, orders.length]);

  const handleUpdateFarmerRating = (farmerName, field, value) => {
    setFarmerRatings((prev) => ({
      ...prev,
      [farmerName]: {
        ...(prev[farmerName] || {
          rating: 5,
          qualityRating: 5,
          freshnessRating: 5,
          packagingRating: 5,
          comment: '',
          submitted: false,
        }),
        [field]: value,
      },
    }));
  };

  const handleFeedbackSubmit = async (order) => {
    const feedback = farmerRatings[order.farmerName] || {
      rating: 5,
      qualityRating: 5,
      freshnessRating: 5,
      packagingRating: 5,
      comment: '',
      submitted: false,
    };

    setSubmittingFeedback((prev) => ({ ...prev, [order.farmerName]: true }));
    try {
      await submitFeedback({
        orderId: order.orderId,
        farmerId: order.farmerId,
        farmerName: order.farmerName,
        buyerName: user?.name || 'FreshMart Bulk Buyer',
        buyerType: 'bulkbuyer',
        productName: order.produce,
        rating: feedback.rating || 5,
        qualityRating: feedback.qualityRating || 5,
        freshnessRating: feedback.freshnessRating || 5,
        packagingRating: feedback.packagingRating || 5,
        deliveryRating: feedback.packagingRating || 5,
        comment: feedback.comment || `Excellent produce quality for ${order.produce}.`,
      });

      setFarmerRatings((prev) => ({
        ...prev,
        [order.farmerName]: {
          ...(prev[order.farmerName] || feedback),
          submitted: true,
        },
      }));
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    } finally {
      setSubmittingFeedback((prev) => ({ ...prev, [order.farmerName]: false }));
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [demandsRes, ordersRes, productsRes] = await Promise.all([
          api.getDemands(),
          api.getOrders({
            userId: user?.id,
            buyerPhone: user?.phone,
            userEmail: user?.email,
            type: 'bulk',
          }),
          api.getProducts(),
        ]);

        if (isMounted) {
          if (demandsRes.success) {
            const isDemoUser = user?.email?.includes('freshmart');
            const userDemands = isDemoUser
              ? (demandsRes.data || [])
              : (demandsRes.data || []).filter(
                  (d) =>
                    !d.userId ||
                    d.userId === user?.id ||
                    d.buyerContact === user?.phone ||
                    d.buyerPhone === user?.phone
                );
            setDemands(userDemands);
          }
          if (ordersRes.success) {
            setOrders(ordersRes.data || []);
          }
          if (productsRes.success) {
            setProducts(productsRes.data || []);
          }
        }
      } catch (err) {
        console.error('Failed to load bulk dashboard data:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.phone]);

  const filteredProducts = products.filter((p) => {
    if (!productSearch) return true;
    const q = productSearch.toLowerCase().trim();
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q) ||
      (p.farmerName || '').toLowerCase().includes(q) ||
      (p.farmerVillage || '').toLowerCase().includes(q)
    );
  });

  const activeDemandsCount = demands.filter(
    (d) => (d.status || '').toLowerCase() === 'active' || (d.status || '').toLowerCase() === 'open'
  ).length;

  const totalSpent = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
  const matchedFarmersCount = demands.length > 0 ? 8 : 0;

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
        <LoadingSpinner size="lg" color="text-farm-600" />
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Loading bulk buyer dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Top Banner Greeting */}
      <div className="bg-gradient-to-r from-farm-800 via-farm-700 to-emerald-800 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <span className="text-9xl">🏪</span>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-farm-600/50 backdrop-blur-sm border border-farm-400/30 text-xs font-semibold uppercase tracking-wider text-emerald-100 mb-3">
              <BuildingStorefrontIcon className="w-4 h-4" />
              Institutional Procurement Hub • {user?.location || 'Regional Supply Cluster'}
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Welcome, {user?.name || 'Bulk Buyer'} 🏪
            </h1>
            <p className="mt-2 text-farm-100 text-sm sm:text-base max-w-2xl">
              Source verified fresh crops directly from local farmers at transparent farm-gate prices with guaranteed next-morning fulfillment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => navigate('/bulk/create-demand')}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-farm-950 font-bold text-sm shadow-md transition-all duration-200 active:scale-95"
            >
              <PlusIcon className="w-5 h-5 stroke-[2.5]" />
              Post New Requirement
            </button>
            <Link
              to="/bulk/matches"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-sm border border-white/20 transition-all duration-200"
            >
              <EyeIcon className="w-4 h-4" />
              View Matches
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Row (3 in a row) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Active Requirements */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Procurement Demands
            </span>
            <span className="p-2.5 rounded-xl bg-farm-50 text-farm-700">
              <DocumentTextIcon className="w-6 h-6" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {activeDemandsCount}
            </span>
            <span className="text-xs font-medium text-farm-700 bg-farm-50 px-2 py-0.5 rounded-full border border-farm-200">
              Active Now
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Open tenders currently seeking local farmer supply
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-farm-700">
            <Link to="/bulk/create-demand" className="hover:underline flex items-center gap-1">
              Add new demand <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 2: Matched Farmers */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Direct Farmer Network
            </span>
            <span className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
              <UsersIcon className="w-6 h-6" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {matchedFarmersCount}
            </span>
            <span className="text-xs font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              {user?.location ? user.location.split(',')[0] : 'Regional'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Pre-qualified farmers within your regional delivery radius
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-amber-700">
            <Link to="/bulk/matches" className="hover:underline flex items-center gap-1">
              Review best matches <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Card 3: Total Orders */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Procurement Volume
            </span>
            <span className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700">
              <CurrencyRupeeIcon className="w-6 h-6" />
            </span>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {formatCurrency(totalSpent)}
            </span>
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              Fulfilled
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Cumulative wholesale trade delivered directly to your gate
          </p>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-emerald-700">
            <span>Direct mandi savings ~18%</span>
          </div>
        </div>
      </div>

      {/* Produce Search & Live Farm Stock Section */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>Search Farm Produce & Live Inventory</span>
              <span className="text-2xl">🥔🌾</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Browse available produce directly from local farmers with live stock & mandi rates
            </p>
          </div>

          <div className="relative max-w-sm w-full">
            <MagnifyingGlassIcon className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search produce (e.g. Potatoes, Tomatoes, Rice)..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-farm-500 focus:border-farm-500"
            />
          </div>
        </div>

        {/* Filtered Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredProducts.slice(0, 8).map((prod) => (
            <div
              key={prod.id}
              className="bg-slate-50/70 hover:bg-white rounded-2xl border border-slate-200/80 hover:border-farm-400 hover:shadow-md transition-all p-4 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl shadow-2xs">
                    {prod.image || '🌾'}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-farm-100 text-farm-800">
                    {prod.category || 'Vegetables'}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mt-3">
                  {prod.name}
                </h3>
                <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                  <MapPinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{prod.farmerName} • {prod.farmerVillage}</span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-slate-400 block">Wholesale Rate</span>
                    <span className="text-base font-extrabold text-slate-900">
                      ₹{prod.pricePerKg}/kg
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Available Stock</span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      {prod.availableKg} kg
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                {prod.farmerPhone && (
                  <a
                    href={`tel:${prod.farmerPhone}`}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                    title={`Call Farmer: ${prod.farmerPhone}`}
                  >
                    <PhoneIcon className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/bulk/create-demand', { state: { product: prod.name, targetPrice: prod.pricePerKg } })}
                  className="flex-1 py-2 px-3 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs text-center transition-colors shadow-2xs"
                >
                  Procure in Bulk
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Sections: Demands & Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Active Demands List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <span>Active Procurement Requirements</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                  {demands.length}
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Click any requirement to view smart AI-matched local farmers
              </p>
            </div>
            <button
              onClick={() => navigate('/bulk/create-demand')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-700 hover:text-farm-800 bg-farm-50 hover:bg-farm-100 px-3 py-1.5 rounded-lg border border-farm-200 transition-colors w-fit"
            >
              <PlusIcon className="w-3.5 h-3.5" />
              Post Requirement
            </button>
          </div>

          {demands.length === 0 ? (
            <EmptyState
              title="No requirements posted yet"
              description="Post your first bulk requirement to instantly connect with vetted farmers."
              actionLabel="Post Requirement"
              onAction={() => navigate('/bulk/create-demand')}
            />
          ) : (
            <div className="space-y-3">
              {demands.map((demand) => (
                <div
                  key={demand.id}
                  onClick={() => navigate('/bulk/matches', { state: { demandId: demand.id, demand } })}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      navigate('/bulk/matches', { state: { demandId: demand.id, demand } });
                    }
                  }}
                  className="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md hover:border-farm-400 transition-all duration-200 cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {demand.id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 group-hover:text-farm-700 transition-colors">
                        {demand.product}
                      </h3>
                      <StatusBadge status={demand.status || 'Active'} size="sm" />
                      <span className="text-xs text-slate-500 font-medium px-2 py-0.5 rounded-md bg-slate-50">
                        {demand.buyerType || 'Institutional'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400 block">Quantity Needed:</span>
                        <span className="font-bold text-slate-800 text-sm">
                          {demand.qtyKg} kg
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Price Range:</span>
                        <span className="font-bold text-slate-800 text-sm">
                          {demand.priceRange || `${formatCurrency(demand.maxPricePerKg)}/kg`}
                        </span>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <span className="text-slate-400 block">Required By:</span>
                        <span className="font-semibold text-slate-700 flex items-center gap-1 mt-0.5">
                          <ClockIcon className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(demand.requiredBy)}
                        </span>
                      </div>
                    </div>

                    {demand.notes && (
                      <p className="text-xs text-slate-500 line-clamp-1 italic bg-slate-50/70 p-1.5 rounded border border-slate-100">
                        &ldquo;{demand.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 shrink-0 gap-2">
                    <span className="text-[11px] text-slate-400">
                      Posted: {formatDate(demand.createdAt)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-farm-700 group-hover:translate-x-0.5 transition-transform">
                      View Matches <ArrowRightIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Recent Bulk Orders */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Recent Orders</h2>
              <p className="text-xs text-slate-500">Fulfilled and pending dispatches</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-4">
            {orders.length === 0 ? (
              <div className="text-center py-8 text-slate-400 text-xs">
                No orders yet. Accept farmer matches to create your first bulk order.
              </div>
            ) : (
              orders.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-800">
                      {order.id}
                    </span>
                    <StatusBadge status={order.status} size="sm" />
                  </div>

                  <div className="text-xs text-slate-600">
                    <p className="font-medium text-slate-800 line-clamp-1">
                      {order.items?.map((item) => `${item.productName || item.name} (${item.qtyKg || item.quantity}kg)`).join(', ') || 'Fresh Produce'}
                    </p>
                    <div className="mt-2 pt-2 border-t border-slate-200/60 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">
                          Farmer: <span className="font-semibold text-slate-700">{order.farmerName}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Order Time and Delivery Place Details */}
                  <div className="pt-2 border-t border-slate-200/70 space-y-1 text-xs text-slate-600">
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <ClockIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>
                        Ordered on: <strong className="text-slate-700 font-semibold">{formatDateTime(order.createdAt)}</strong>
                      </span>
                    </div>
                    {order.buyerAddress && (
                      <div className="flex items-start gap-1.5 text-slate-500">
                        <MapPinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        <span>
                          Delivery to: <strong className="text-slate-700 font-semibold">{order.buyerAddress}</strong>
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-slate-500">
                      <MapPinIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        Collection Point: <strong className="text-slate-700 font-semibold">{order.collectionPoint || 'Central Aggregation Point'}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Track Order Toggle Button */}
                  <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => toggleTracking(order.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-700 hover:text-farm-800 bg-white hover:bg-farm-50 px-3 py-1.5 rounded-lg border border-farm-200 transition-colors cursor-pointer"
                    >
                      <TruckIcon className="w-3.5 h-3.5" />
                      <span>{expandedTracking[order.id] ? 'Hide Tracking' : 'Track Order'}</span>
                      <ChevronRightIcon
                        className={`w-3.5 h-3.5 transition-transform ${
                          expandedTracking[order.id] ? 'rotate-90' : ''
                        }`}
                      />
                    </button>
                  </div>

                  {/* Inline Tracking Timeline */}
                  {expandedTracking[order.id] && (
                    <div className="mt-3 p-3.5 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-3">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                          Tracking Timeline
                        </h4>
                        <span className="text-[11px] font-semibold text-farm-700 bg-farm-50 px-2 py-0.5 rounded border border-farm-200">
                          {order.status || 'Placed'}
                        </span>
                      </div>

                      <div className="space-y-3 relative pl-2">
                        {TRACKING_STEPS.map((step, idx) => {
                          const currentIdx = getStepIndex(order.status);
                          const isDone = idx <= currentIdx;
                          const isCurrent = idx === currentIdx;

                          return (
                            <div key={step.id} className="flex items-start gap-3 relative">
                              {idx < TRACKING_STEPS.length - 1 && (
                                <div
                                  className={`absolute left-2.5 top-5 w-0.5 h-7 -ml-px ${
                                    idx < currentIdx ? 'bg-farm-500' : 'bg-slate-200'
                                  }`}
                                />
                              )}
                              <div
                                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 z-10 ${
                                  isDone
                                    ? 'bg-farm-600 text-white shadow-2xs'
                                    : 'bg-slate-200 text-slate-500'
                                }`}
                              >
                                {isDone ? '✓' : idx + 1}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-xs font-bold ${
                                    isCurrent
                                      ? 'text-farm-700'
                                      : isDone
                                      ? 'text-slate-800'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {step.title}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Payment Selection Options */}
                  <div className="pt-2 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Payment:</span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded ${
                          order.paymentStatus === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentStatus || 'Pending'}
                      </span>
                    </div>

                    {order.paymentStatus !== 'Paid' && (
                      <div className="space-y-2 pt-1">
                        <div className="grid grid-cols-3 gap-1.5">
                          {['UPI', 'Card', 'COD'].map((method) => {
                            const isSelected =
                              (paymentSelections[order.id]?.method || 'UPI') === method;
                            return (
                              <button
                                key={method}
                                type="button"
                                onClick={() => handleSelectPaymentMethod(order.id, method)}
                                className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                                  isSelected
                                    ? 'bg-farm-600 text-white border-farm-600 shadow-2xs'
                                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                                }`}
                              >
                                {method}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleConfirmPayment(order)}
                          className="w-full py-1.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors shadow-2xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>Confirm {paymentSelections[order.id]?.method || 'UPI'} Payment</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Rate & Review Farmers Feedback Section */}
      <div className="space-y-4 pt-2">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <span>Rate & Review Farmers ⭐</span>
          </h2>
          <p className="text-xs text-slate-500">
            Share your experience with farmer produce quality after receiving delivery
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          {reviewOrders.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <span className="text-4xl">⭐</span>
              <h3 className="text-base font-bold text-slate-800">No Rated Farmers Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Rating to a farmer can only be given after receiving your delivery. Delivered wholesale orders will appear here for quality grading and feedback.
              </p>
              {orders.length > 0 && deliveredOrders.length === 0 && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  <span>📦</span>
                  <span>You have {orders.length} order(s) in progress. Farmer rating unlocks upon delivery completion.</span>
                </div>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviewOrders.map((order) => {
                const current = farmerRatings[order.farmerName] || {
                  rating: 5,
                  qualityRating: 5,
                  freshnessRating: 5,
                  packagingRating: 5,
                  comment: '',
                  submitted: false,
                };
                const isSubmitted = current.submitted;
                const isSubmitting = !!submittingFeedback[order.farmerName];

                return (
                  <div
                    key={order.farmerName}
                    className={`flex flex-col justify-between p-4 sm:p-5 rounded-2xl border transition-all ${
                      isSubmitted
                        ? 'border-emerald-200 bg-emerald-50/20'
                        : 'border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-farm-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="space-y-4">
                      {/* Farmer Name & Produce Delivered */}
                      <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                        <div>
                          <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                            {order.farmerName}
                          </h3>
                          <div className="inline-flex items-center gap-1.5 mt-1 px-2.5 py-0.5 rounded-full bg-farm-50 text-farm-700 border border-farm-200/80 text-xs font-semibold">
                            <span>🌱</span>
                            <span>{order.produce}</span>
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400">
                          {order.date}
                        </span>
                      </div>

                      {/* Overall Star Rating */}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-semibold text-slate-700">
                            Overall Rating
                          </span>
                          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200/60">
                            {current.rating} / 5
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              disabled={isSubmitted || isSubmitting}
                              onClick={() => handleUpdateFarmerRating(order.farmerName, 'rating', star)}
                              className={`text-xl transition-transform ${
                                isSubmitted
                                  ? 'cursor-default opacity-90'
                                  : 'cursor-pointer hover:scale-125 focus:outline-none'
                              }`}
                              aria-label={`${star} Star`}
                            >
                              {star <= current.rating ? '⭐' : '☆'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Sub-rating rows in a small grid: Quality, Freshness, Packaging */}
                      <div className="p-3 bg-white rounded-xl border border-slate-200/60 space-y-2.5 shadow-2xs">
                        {/* Quality */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600">Quality:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                disabled={isSubmitted || isSubmitting}
                                onClick={() => handleUpdateFarmerRating(order.farmerName, 'qualityRating', star)}
                                className={`text-sm transition-transform ${
                                  isSubmitted ? 'cursor-default' : 'cursor-pointer hover:scale-125'
                                }`}
                                aria-label={`Quality ${star} star`}
                              >
                                {star <= current.qualityRating ? '⭐' : '☆'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Freshness */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600">Freshness:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                disabled={isSubmitted || isSubmitting}
                                onClick={() => handleUpdateFarmerRating(order.farmerName, 'freshnessRating', star)}
                                className={`text-sm transition-transform ${
                                  isSubmitted ? 'cursor-default' : 'cursor-pointer hover:scale-125'
                                }`}
                                aria-label={`Freshness ${star} star`}
                              >
                                {star <= current.freshnessRating ? '⭐' : '☆'}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Packaging */}
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-600">Packaging:</span>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                disabled={isSubmitted || isSubmitting}
                                onClick={() => handleUpdateFarmerRating(order.farmerName, 'packagingRating', star)}
                                className={`text-sm transition-transform ${
                                  isSubmitted ? 'cursor-default' : 'cursor-pointer hover:scale-125'
                                }`}
                                aria-label={`Packaging ${star} star`}
                              >
                                {star <= current.packagingRating ? '⭐' : '☆'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Comment Textarea (2 rows) */}
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Comments
                        </label>
                        <textarea
                          rows={2}
                          disabled={isSubmitted || isSubmitting}
                          value={current.comment}
                          onChange={(e) => handleUpdateFarmerRating(order.farmerName, 'comment', e.target.value)}
                          placeholder="Write feedback about crop quality, grading..."
                          className="w-full text-xs rounded-xl border border-slate-200 p-2.5 bg-white focus:ring-2 focus:ring-farm-500 focus:border-farm-500 outline-none disabled:bg-slate-100 disabled:text-slate-500 resize-none transition-all"
                        />
                      </div>
                    </div>

                    {/* Submit Button or Inline Success Message */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      {isSubmitted ? (
                        <div className="py-2.5 px-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center justify-center gap-1.5 shadow-2xs">
                          <span>✅ Feedback submitted! Thank you.</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleFeedbackSubmit(order)}
                          disabled={isSubmitting}
                          className="w-full py-2.5 px-4 bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
                        >
                          {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Payment Gateway Modal for UPI / Card Redirects */}
      <PaymentGatewayModal
        isOpen={Boolean(payingOrder)}
        onClose={() => setPayingOrder(null)}
        amount={payingOrder?.totalAmount || 0}
        orderTitle={`Wholesale Order #${payingOrder?.id || ''}`}
        orderSubtitle={`Farmer: ${payingOrder?.farmerName || 'Farmer'} • ${payingOrder?.collectionPoint || 'Regional Hub'}`}
        onPaymentSuccess={handlePayingOrderSuccess}
      />
    </div>
  );
}
