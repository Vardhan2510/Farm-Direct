import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getProducts, getOrders, getDemands, getFeedbacks } from '../../services/api';
import { formatCurrency, getTimeAgo, formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  ArrowRightIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

/**
 * FarmerDashboard Page
 * Ultra-simple, high-contrast, touch-first dashboard designed for low-digital-literacy farmers.
 */
export default function FarmerDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayEarnings: 2450,
    activeOrdersCount: 3,
    produceListedCount: 5,
    nearbyDemandCount: 8,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    setFeedbackLoading(true);

    getFeedbacks({ farmerId: user?.farmerId || 'F001' })
      .then((res) => {
        if (!isMounted) return;
        if (res.success && Array.isArray(res.data)) {
          setFeedbacks(res.data);
        } else {
          setFeedbacks([]);
        }
      })
      .catch((err) => {
        console.error('Failed to load feedbacks:', err);
        if (isMounted) setFeedbacks([]);
      })
      .finally(() => {
        if (isMounted) setFeedbackLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user?.farmerId]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const currentFId = user?.farmerId || (user?.email?.includes('ravi') ? 'F001' : user?.id);
    Promise.all([
      getProducts({ farmerId: currentFId, userId: user?.id }),
      getOrders({ farmerId: currentFId, userId: user?.id }),
      getDemands({ status: 'Active' }),
    ])
      .then(([prodRes, ordRes, demRes]) => {
        if (!isMounted) return;

        const isDemo = user?.email?.includes('ravi');
        const listedCount = prodRes.success && prodRes.data ? prodRes.data.length : (isDemo ? 5 : 0);
        const activeOrders = ordRes.success && ordRes.data
          ? ordRes.data.filter((o) => ['Placed', 'Confirmed', 'In Transit', 'Out for Delivery', 'Farmers Matched'].includes(o.status)).length
          : (isDemo ? 3 : 0);
        const demandCount = demRes.success && demRes.data ? demRes.data.length : 8;

        // Calculate today's earnings: Only delivered & paid orders count for new farmers
        let earnings = 0;
        if (isDemo) {
          earnings = 2450;
        } else if (ordRes.success && Array.isArray(ordRes.data)) {
          const deliveredPaid = ordRes.data.filter(
            (o) => (o.status || '').toLowerCase() === 'delivered' && (o.paymentStatus || '').toLowerCase() === 'paid'
          );
          earnings = deliveredPaid.reduce((sum, o) => sum + Number(o.totalPrice || o.totalAmount || 0), 0);
        }

        setStats({
          todayEarnings: earnings,
          activeOrdersCount: activeOrders,
          produceListedCount: listedCount,
          nearbyDemandCount: demandCount,
        });

        // Set recent activities
        const activities = [
          {
            id: 'act-1',
            type: 'order',
            title: 'New bulk order received',
            description: 'SRKR College Mess ordered 150 kg Sona Masoori Rice',
            amount: 8400,
            time: '25 minutes ago',
            icon: '📦',
            color: 'bg-blue-50 text-blue-700 border-blue-200',
          },
          {
            id: 'act-2',
            type: 'payment',
            title: 'Payment credited to Bank A/C',
            description: 'UPI direct settlement for Order #ORD882190',
            amount: 2450,
            time: '2 hours ago',
            icon: '💰',
            color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          },
          {
            id: 'act-3',
            type: 'sale',
            title: 'Produce batch collected',
            description: 'Bhimavaram EV van picked up 50 kg Vine Tomatoes',
            time: '5 hours ago',
            icon: '🚚',
            color: 'bg-amber-50 text-amber-700 border-amber-200',
          },
          {
            id: 'act-4',
            type: 'demand',
            title: 'New high-price demand nearby',
            description: 'Hotel Grand Riverview seeking 120 kg Banginapalli Mangoes',
            time: 'Yesterday',
            icon: '📈',
            color: 'bg-purple-50 text-purple-700 border-purple-200',
          },
        ];
        setRecentActivities(activities);
      })
      .catch((err) => {
        console.error('Error loading dashboard data:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const quickActions = [
    {
      title: 'Sell Using Voice',
      subtitle: 'నోటితో చెప్పి అమ్మండి (Speak & Sell)',
      path: '/farmer/add-produce?voice=true',
      icon: '🎙️',
      badge: 'AI Powered',
      bgClass: 'bg-gradient-to-r from-emerald-600 to-farm-700 text-white shadow-emerald-700/20 hover:from-emerald-700 hover:to-farm-800',
      isHero: true,
    },
    {
      title: 'Add Produce',
      subtitle: 'పంటను జాబితా చేయండి (List harvest)',
      path: '/farmer/add-produce',
      icon: '🌾',
      bgClass: 'bg-white hover:bg-farm-50/80 border-2 border-farm-200 text-slate-800 shadow-sm',
    },
    {
      title: 'Nearby Demand',
      subtitle: '8 wholesale buyers waiting',
      path: '/farmer/nearby-demand',
      icon: '📈',
      badge: `${stats.nearbyDemandCount} Active`,
      bgClass: 'bg-white hover:bg-purple-50/80 border-2 border-purple-200 text-slate-800 shadow-sm',
    },
    {
      title: 'My Orders',
      subtitle: 'View & confirm pickups',
      path: '/farmer/orders',
      icon: '📦',
      badge: `${stats.activeOrdersCount} Pending`,
      bgClass: 'bg-white hover:bg-blue-50/80 border-2 border-blue-200 text-slate-800 shadow-sm',
    },
    {
      title: 'Collection Schedule',
      subtitle: 'Bhimavaram dispatch hub timings',
      path: '/farmer/collection',
      icon: '🚚',
      bgClass: 'bg-white hover:bg-amber-50/80 border-2 border-amber-200 text-slate-800 shadow-sm',
    },
    {
      title: 'My Earnings',
      subtitle: 'Passbook & direct bank transfer',
      path: '/farmer/earnings',
      icon: '💰',
      bgClass: 'bg-white hover:bg-emerald-50/80 border-2 border-emerald-200 text-slate-800 shadow-sm',
    },
  ];

  // Feedback summary calculations
  const totalReviews = feedbacks.length;
  const avgRating = totalReviews > 0
    ? (feedbacks.reduce((sum, f) => sum + (Number(f.rating) || 0), 0) / totalReviews).toFixed(1)
    : '4.5';

  const avgQuality = totalReviews > 0
    ? (feedbacks.reduce((sum, f) => sum + (Number(f.qualityRating) || Number(f.rating) || 0), 0) / totalReviews).toFixed(1)
    : '4.5';

  const avgFreshness = totalReviews > 0
    ? (feedbacks.reduce((sum, f) => sum + (Number(f.freshnessRating) || Number(f.rating) || 0), 0) / totalReviews).toFixed(1)
    : '4.8';

  const avgDelivery = totalReviews > 0
    ? (feedbacks.reduce((sum, f) => sum + (Number(f.deliveryRating || f.packagingRating) || Number(f.rating) || 0), 0) / totalReviews).toFixed(1)
    : '4.3';

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Top Welcome Bar */}
      <div className="bg-gradient-to-r from-farm-700 via-farm-800 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        {/* Background decorative leaves */}
        <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-sm mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Live Mandi Rates Connected</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {user?.name || 'Ravi Kumar'} 👨‍🌾
            </h1>
            <p className="text-farm-100 text-sm sm:text-base mt-1 flex items-center gap-1.5">
              <MapPinIcon className="w-4 h-4 text-emerald-300" />
              <span>{user?.location || 'Bhimavaram, West Godavari District, Andhra Pradesh'}</span>
            </p>
          </div>

          <Link
            to="/farmer/add-produce?voice=true"
            className="inline-flex items-center justify-center gap-2 bg-white text-farm-800 hover:bg-farm-50 font-bold px-5 py-3 rounded-2xl shadow-md transition-all active:scale-95 text-sm sm:text-base self-start sm:self-auto cursor-pointer"
          >
            <span>🎙️ Sell Produce Fast</span>
            <ArrowRightIcon className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" text="Loading farm insights..." />
        </div>
      ) : (
        <>
          {/* 4 KPI Cards in 2x2 Grid with Big Numbers */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Today's Overview (ఈరోజు సారాంశం)
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {/* Today's Earnings (Green) */}
              <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl">💰</span>
                  <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    Settled
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-800 mt-2">
                  ₹{stats.todayEarnings.toLocaleString('en-IN')}
                </div>
                <div className="text-xs font-semibold text-emerald-900 mt-1">
                  Today's Earnings
                </div>
              </div>

              {/* Active Orders (Blue) */}
              <div className="bg-blue-50/80 border-2 border-blue-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl">📦</span>
                  <span className="text-[11px] font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">
                    Dispatch
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-blue-800 mt-2">
                  {stats.activeOrdersCount}
                </div>
                <div className="text-xs font-semibold text-blue-900 mt-1">
                  Active Orders
                </div>
              </div>

              {/* Produce Listed (Amber) */}
              <div className="bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl">🌾</span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                    Live
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-amber-800 mt-2">
                  {stats.produceListedCount}
                </div>
                <div className="text-xs font-semibold text-amber-900 mt-1">
                  Produce Listed
                </div>
              </div>

              {/* Nearby Demand (Purple) */}
              <div className="bg-purple-50/80 border-2 border-purple-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-2xl sm:text-3xl">📈</span>
                  <span className="text-[11px] font-bold text-purple-800 bg-purple-100 px-2 py-0.5 rounded-full">
                    Hot
                  </span>
                </div>
                <div className="text-2xl sm:text-3xl font-black text-purple-800 mt-2">
                  {stats.nearbyDemandCount}
                </div>
                <div className="text-xs font-semibold text-purple-900 mt-1">
                  Nearby Demand
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions: 6 Large Touch-Friendly Tiles (min 80px height) in 2-Column Grid */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Quick Actions (త్వరిత చర్యలు)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {quickActions.map((action, idx) => (
                <Link
                  key={idx}
                  to={action.path}
                  className={`min-h-[88px] rounded-2xl p-4 sm:p-5 flex items-center justify-between transition-all duration-200 transform hover:-translate-y-0.5 shadow-sm ${action.bgClass}`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-3xl sm:text-4xl shrink-0 p-2 rounded-xl bg-black/5">
                      {action.icon}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base sm:text-lg font-bold">
                          {action.title}
                        </span>
                        {action.badge && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${action.isHero ? 'bg-amber-400 text-slate-900' : 'bg-farm-100 text-farm-800'}`}>
                            {action.badge}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs mt-0.5 ${action.isHero ? 'text-emerald-100 font-medium' : 'text-slate-500'}`}>
                        {action.subtitle}
                      </p>
                    </div>
                  </div>
                  <ArrowRightIcon className={`w-5 h-5 shrink-0 ${action.isHero ? 'text-white' : 'text-slate-400'}`} />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Activity Section */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Recent Activity</span>
                <span className="text-slate-400 font-normal text-xs">(ఇటీవలి లావాదేవీలు)</span>
              </h2>
              <Link
                to="/farmer/orders"
                className="text-xs font-semibold text-farm-700 hover:text-farm-800 hover:underline"
              >
                View all orders →
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <div
                  key={act.id}
                  className="py-3 sm:py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/50 rounded-xl px-2 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl border flex items-center justify-center text-lg shrink-0 ${act.color}`}>
                      {act.icon}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        {act.title}
                      </p>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {act.description}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    {act.amount && (
                      <span className="text-sm font-bold text-farm-700 block">
                        +{formatCurrency(act.amount)}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 block">
                      {act.time}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Feedback & Ratings Section */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                  <span>Customer Feedback & Ratings ⭐</span>
                  <span className="text-slate-400 font-normal text-xs sm:text-sm">
                    (ఖాతాదారుల అభిప్రాయాలు)
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Produce quality ratings and reviews from direct consumers & bulk buyers
                </p>
              </div>

              {!feedbackLoading && totalReviews > 0 && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-farm-50 text-farm-700 border border-farm-200 text-xs font-bold">
                  <span>🏆 Verified Farm Reputation</span>
                </div>
              )}
            </div>

            {feedbackLoading ? (
              <div className="py-12 flex flex-col items-center justify-center text-center">
                <LoadingSpinner size="md" color="text-farm-600" />
                <p className="mt-3 text-xs font-semibold text-slate-500 animate-pulse">
                  Loading customer feedback & ratings...
                </p>
              </div>
            ) : feedbacks.length === 0 ? (
              <EmptyState
                icon={<span className="text-3xl">⭐</span>}
                title="No feedbacks yet"
                description="Once buyers receive and inspect your harvest batches, their ratings and reviews will appear here."
              />
            ) : (
              <>
                {/* Top Rating Summary: Large Star + 4.5/5.0 + Sub-rating progress bars */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-farm-50/20 to-emerald-50/30 border border-slate-200/70">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    {/* Overall Score Box */}
                    <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-4 bg-white rounded-xl border border-slate-200/80 shadow-2xs">
                      <div className="text-4xl sm:text-5xl mb-1">⭐</div>
                      <div className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                        {avgRating}<span className="text-xl sm:text-2xl font-semibold text-slate-400">/5.0</span>
                      </div>
                      <div className="flex items-center gap-1 mt-1 text-amber-500 text-base">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <span key={s}>
                            {s <= Math.round(Number(avgRating)) ? '⭐' : '☆'}
                          </span>
                        ))}
                      </div>
                      <p className="text-xs font-medium text-slate-500 mt-2">
                        Based on <span className="font-bold text-slate-800">{totalReviews}</span> customer reviews
                      </p>
                    </div>

                    {/* Sub-rating Averages Bar: Quality, Freshness, Delivery */}
                    <div className="md:col-span-8 space-y-3.5 bg-white p-4 sm:p-5 rounded-xl border border-slate-200/80 shadow-2xs">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Detailed Rating Breakdown
                      </h3>

                      {/* Quality */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                          <span className="text-slate-700 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Produce Quality (నాణ్యత)
                          </span>
                          <span className="text-emerald-700 font-bold font-mono">
                            {avgQuality} / 5.0
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (Number(avgQuality) / 5) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Freshness */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                          <span className="text-slate-700 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-teal-500"></span>
                            Harvest Freshness (తాజాదనం)
                          </span>
                          <span className="text-teal-700 font-bold font-mono">
                            {avgFreshness} / 5.0
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-teal-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (Number(avgFreshness) / 5) * 100)}%` }}
                          />
                        </div>
                      </div>

                      {/* Delivery */}
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1 font-semibold">
                          <span className="text-slate-700 flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            Delivery & Packaging (రవాణా & ప్యాకింగ్)
                          </span>
                          <span className="text-amber-700 font-bold font-mono">
                            {avgDelivery} / 5.0
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${Math.min(100, (Number(avgDelivery) / 5) * 100)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* List of Individual Feedback Cards */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Individual Customer Feedbacks
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {feedbacks.map((fb) => {
                      const isBulk = (fb.buyerType || '').toLowerCase().includes('bulk');
                      const ratingNum = Math.round(Number(fb.rating) || 5);

                      return (
                        <div
                          key={fb.id}
                          className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white hover:border-farm-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-3"
                        >
                          <div>
                            {/* Header: Buyer name, type badge, and Date */}
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="font-bold text-slate-900 text-sm">
                                    {fb.buyerName || 'FarmDirect Buyer'}
                                  </span>
                                  <span
                                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide border ${
                                      isBulk
                                        ? 'bg-purple-50 text-purple-700 border-purple-200'
                                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    }`}
                                  >
                                    {isBulk ? '🏢 Bulk Buyer' : '👤 Consumer'}
                                  </span>
                                </div>
                                <div className="inline-flex items-center gap-1.5 mt-1 text-xs font-medium text-slate-600">
                                  <span className="text-farm-600 font-semibold">🌱 Produce:</span>
                                  <span className="font-semibold text-slate-800">
                                    {fb.productName || 'Fresh Produce'}
                                  </span>
                                </div>
                              </div>

                              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                                {formatDate(fb.createdAt || fb.date)}
                              </span>
                            </div>

                            {/* Star Rating Display (filled stars) */}
                            <div className="flex items-center gap-1 mt-2">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <span
                                  key={s}
                                  className="text-base"
                                  aria-label={s <= ratingNum ? 'Star filled' : 'Star empty'}
                                >
                                  {s <= ratingNum ? '⭐' : '☆'}
                                </span>
                              ))}
                              <span className="ml-1.5 text-xs font-bold text-slate-700">
                                {fb.rating}.0
                              </span>
                            </div>

                            {/* Comment Text */}
                            <p className="mt-2 text-xs text-slate-600 leading-relaxed italic bg-white/70 p-2.5 rounded-lg border border-slate-100">
                              "{fb.comment || 'Produce received in great condition directly from farm.'}"
                            </p>
                          </div>

                          {/* Sub-ratings details if available */}
                          {(fb.qualityRating || fb.freshnessRating || fb.deliveryRating) && (
                            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                              <span>Quality: <strong className="text-slate-700">{fb.qualityRating || fb.rating}★</strong></span>
                              <span>Freshness: <strong className="text-slate-700">{fb.freshnessRating || fb.rating}★</strong></span>
                              <span>Delivery: <strong className="text-slate-700">{fb.deliveryRating || fb.packagingRating || 4}★</strong></span>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
