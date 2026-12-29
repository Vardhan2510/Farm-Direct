import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { submitFeedback } from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import PaymentGatewayModal from '../../components/common/PaymentGatewayModal';
import {
  ClipboardDocumentListIcon,
  TruckIcon,
  MapPinIcon,
  ClockIcon,
  CurrencyRupeeIcon,
  ChevronRightIcon,
  SparklesIcon,
  CheckCircleIcon,
  ChatBubbleBottomCenterTextIcon,
  XMarkIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';

const TRACKING_STEPS = [
  { id: 'placed', title: 'Order Placed', matchKeys: ['placed'] },
  { id: 'confirmed', title: 'Order Confirmed', matchKeys: ['confirmed'] },
  { id: 'farmers_matched', title: 'Farmers Matched', matchKeys: ['farmers matched', 'matched', 'farmersmatched'] },
  { id: 'route_optimized', title: 'Route Optimized', matchKeys: ['route optimized', 'routeoptimized'] },
  { id: 'pickup_in_progress', title: 'Pickup in Progress', matchKeys: ['pickup in progress', 'pickupinprogress', 'in transit'] },
  { id: 'out_for_delivery', title: 'Out for Delivery', matchKeys: ['out for delivery', 'outfordelivery'] },
  { id: 'delivered', title: 'Delivered', matchKeys: ['delivered'] },
];

const getStepIndex = (status) => {
  const norm = (status || '').toLowerCase().replace(/[\s-_]/g, '');
  if (norm === 'delivered') return 6;
  if (norm.includes('outfordelivery')) return 5;
  if (norm.includes('pickup') || norm.includes('transit')) return 4;
  if (norm.includes('route')) return 3;
  if (norm.includes('matched')) return 2;
  if (norm.includes('confirm')) return 1;
  return 0;
};

/**
 * BulkOrders Component
 * Dedicated page for bulk buyers to view, manage, track, pay, and review their wholesale orders.
 */
export default function BulkOrders() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('ALL'); // 'ALL' | 'ACTIVE' | 'DELIVERED'

  // Expanded tracking accordion
  const [expandedTracking, setExpandedTracking] = useState({});
  // Payment Modal state
  const [payingOrder, setPayingOrder] = useState(null);
  // Feedback state modal
  const [reviewOrder, setReviewOrder] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [submittedFeedbackIds, setSubmittedFeedbackIds] = useState({});

  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const res = await api.getOrders({
          userId: user?.id,
          buyerPhone: user?.phone,
          userEmail: user?.email,
          type: 'bulk',
        });
        if (isMounted && res.success) {
          setOrders(res.data || []);
        }
      } catch (err) {
        console.error('Error fetching bulk orders:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      isMounted = false;
    };
  }, [user?.id, user?.phone]);

  const toggleTracking = (orderId) => {
    setExpandedTracking((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const filteredOrders = useMemo(() => {
    if (selectedTab === 'ACTIVE') {
      return orders.filter((o) => {
        const s = (o.status || '').toLowerCase();
        return !['delivered', 'cancelled'].includes(s);
      });
    }
    if (selectedTab === 'DELIVERED') {
      return orders.filter((o) => (o.status || '').toLowerCase() === 'delivered');
    }
    return orders;
  }, [orders, selectedTab]);

  const handlePaySuccess = ({ paymentMethod, transactionId }) => {
    if (!payingOrder) return;
    const orderId = payingOrder.id;

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentStatus: 'Paid',
              paymentMethod,
              transactionId,
            }
          : o
      )
    );
    setPayingOrder(null);
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!reviewOrder) return;

    try {
      setIsSubmittingFeedback(true);
      await submitFeedback({
        orderId: reviewOrder.id,
        farmerId: reviewOrder.farmerId,
        farmerName: reviewOrder.farmerName,
        buyerName: user?.name || 'Bulk Procurement Buyer',
        buyerType: 'bulkbuyer',
        productName: reviewOrder.items?.[0]?.productName || 'Produce Batch',
        rating: feedbackRating,
        comment: feedbackComment || 'Good quality produce batch delivered as scheduled.',
      });

      setSubmittedFeedbackIds((prev) => ({ ...prev, [reviewOrder.id]: true }));
      setReviewOrder(null);
      setFeedbackComment('');
    } catch (err) {
      console.error('Failed to submit feedback:', err);
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-farm-100 text-farm-800 font-bold">
              <ClipboardDocumentListIcon className="w-6 h-6" />
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
              My Wholesale Orders
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track wholesale farm procurement, dispatch status, payment verification & farmer reviews
          </p>
        </div>

        <button
          onClick={() => navigate('/bulk/matches')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm transition-all"
        >
          <span>Procure New Harvest</span>
          <ArrowRightIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        {[
          { id: 'ALL', label: 'All Orders', count: orders.length },
          {
            id: 'ACTIVE',
            label: 'In Transit / Processing',
            count: orders.filter((o) => !['delivered', 'cancelled'].includes((o.status || '').toLowerCase())).length,
          },
          {
            id: 'DELIVERED',
            label: 'Delivered',
            count: orders.filter((o) => (o.status || '').toLowerCase() === 'delivered').length,
          },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`pb-3 px-3 text-xs sm:text-sm font-bold transition-all border-b-2 cursor-pointer flex items-center gap-1.5 ${
              selectedTab === tab.id
                ? 'border-farm-600 text-farm-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <span>{tab.label}</span>
            <span
              className={`text-[11px] px-2 py-0.5 rounded-full ${
                selectedTab === tab.id
                  ? 'bg-farm-100 text-farm-800 font-extrabold'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Orders Content */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center">
          <LoadingSpinner size="lg" color="text-farm-600" />
          <p className="text-xs text-slate-500 mt-3 font-medium animate-pulse">
            Loading wholesale orders...
          </p>
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          title="No orders in this category"
          description="You don't have any wholesale procurement orders matching this filter."
          actionLabel="Find Matching Farmers"
          onAction={() => navigate('/bulk/matches')}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => {
            const isDelivered = (order.status || '').toLowerCase() === 'delivered';
            const isPaid = (order.paymentStatus || '').toLowerCase() === 'paid';
            const isFeedbackDone = submittedFeedbackIds[order.id];

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm hover:shadow-md transition-all space-y-4"
              >
                {/* Card Top: Order ID, Status, Date */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono font-extrabold text-sm px-3 py-1 rounded-xl bg-slate-100 text-slate-800 border border-slate-200">
                      {order.id}
                    </span>
                    <StatusBadge status={order.status} size="sm" />
                    {isDelivered && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircleIcon className="w-4 h-4 text-emerald-600" /> Delivered
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <div className="flex items-center gap-1">
                      <ClockIcon className="w-4 h-4 text-slate-400" />
                      <span>Ordered: {formatDateTime(order.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Farmer & Produce Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Col 1: Farmer info */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">
                      Farmer Details
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <span>👨‍🌾</span>
                      <span>{order.farmerName || 'Ravi Kumar'}</span>
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>{order.farmerVillage || 'Bhimavaram'}, West Godavari</span>
                    </p>
                    <p className="text-[11px] text-emerald-700 font-medium pt-1">
                      Hub: {order.collectionPoint || 'Bhimavaram Central Agri Hub'}
                    </p>
                  </div>

                  {/* Col 2: Produce and Quantity */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">
                      Produce Specifications
                    </span>
                    <div className="space-y-1">
                      {(order.items || []).map((item, i) => (
                        <div key={i} className="flex justify-between items-baseline">
                          <span className="text-sm font-bold text-slate-800">
                            {item.productName}
                          </span>
                          <span className="text-xs font-extrabold text-slate-900 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                            {item.qtyKg || item.quantity} kg
                          </span>
                        </div>
                      ))}
                      {order.items?.[0]?.pricePerKg && (
                        <p className="text-xs text-slate-500 pt-1">
                          Unit Rate: {formatCurrency(order.items[0].pricePerKg)}/kg
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Col 3: Payment & Total */}
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">
                      Financial Summary
                    </span>
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs text-slate-600">Total Amount:</span>
                      <span className="text-lg font-black text-farm-700">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-200">
                      <span className="text-slate-500">Payment:</span>
                      <span
                        className={`font-bold px-2 py-0.5 rounded-md ${
                          isPaid
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {order.paymentMethod || 'UPI'} • {isPaid ? 'Paid Online ✅' : 'Pending (COD)'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tracking Timeline (Expandable) */}
                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggleTracking(order.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-farm-700 hover:text-farm-800 bg-farm-50 hover:bg-farm-100 px-3.5 py-2 rounded-xl border border-farm-200 transition-colors w-fit cursor-pointer"
                  >
                    <TruckIcon className="w-4 h-4" />
                    <span>{expandedTracking[order.id] ? 'Hide Live Tracking' : 'Track Order Live'}</span>
                    <ChevronRightIcon
                      className={`w-3.5 h-3.5 transition-transform ${
                        expandedTracking[order.id] ? 'rotate-90' : ''
                      }`}
                    />
                  </button>

                  <div className="flex items-center gap-2">
                    {/* Pay button if payment is pending */}
                    {!isPaid && (
                      <button
                        type="button"
                        onClick={() => setPayingOrder(order)}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs"
                      >
                        Pay Now • {formatCurrency(order.totalAmount)}
                      </button>
                    )}

                    {/* Rate farmer if delivered */}
                    {isDelivered && (
                      <button
                        type="button"
                        disabled={isFeedbackDone}
                        onClick={() => setReviewOrder(order)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                          isFeedbackDone
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200'
                        }`}
                      >
                        <ChatBubbleBottomCenterTextIcon className="w-4 h-4" />
                        <span>{isFeedbackDone ? 'Rated ✅' : 'Rate Farmer ⭐'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline 7-Step Tracking Timeline */}
                {expandedTracking[order.id] && (
                  <div className="mt-4 p-4 bg-slate-50/80 rounded-2xl border border-slate-200 space-y-3">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                      Wholesale Dispatch Timeline
                    </h4>
                    <div className="relative pl-6 space-y-3.5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                      {TRACKING_STEPS.map((step, idx) => {
                        const stepIdx = getStepIndex(order.status);
                        const isCompleted = isDelivered ? true : idx < stepIdx;
                        const isCurrent = !isDelivered && idx === stepIdx;

                        return (
                          <div key={step.id} className="relative">
                            <div
                              className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                isCompleted
                                  ? 'bg-emerald-500 text-white'
                                  : isCurrent
                                  ? 'bg-emerald-600 text-white ring-4 ring-emerald-200 animate-pulse'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {isCompleted ? '✓' : idx + 1}
                            </div>
                            <div className="ml-1">
                              <span
                                className={`text-xs font-bold block ${
                                  isCompleted
                                    ? 'text-emerald-700'
                                    : isCurrent
                                    ? 'text-emerald-900'
                                    : 'text-slate-400'
                                }`}
                              >
                                {step.title}
                              </span>
                              <p className="text-[11px] text-slate-500">
                                {isCompleted
                                  ? 'Milestone completed'
                                  : isCurrent
                                  ? 'Active status in progress'
                                  : 'Pending'}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Gateway Modal */}
      <PaymentGatewayModal
        isOpen={Boolean(payingOrder)}
        onClose={() => setPayingOrder(null)}
        amount={payingOrder?.totalAmount || 0}
        orderTitle={`Wholesale Order #${payingOrder?.id || ''}`}
        orderSubtitle={`Farmer: ${payingOrder?.farmerName || 'West Godavari Farmer'}`}
        onPaymentSuccess={handlePaySuccess}
      />

      {/* Feedback Dialog */}
      {reviewOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Rate Farmer: {reviewOrder.farmerName}
                </h3>
                <p className="text-xs text-slate-500">Order #{reviewOrder.id}</p>
              </div>
              <button
                onClick={() => setReviewOrder(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center gap-1 text-2xl">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFeedbackRating(star)}
                      className="text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                    >
                      {star <= feedbackRating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Comments & Produce Quality Feedback
                </label>
                <textarea
                  rows="3"
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Share feedback on freshness, batch uniformity, packaging, and delivery punctuality..."
                  className="w-full text-xs p-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-farm-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewOrder(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingFeedback}
                  className="px-5 py-2 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm disabled:opacity-60"
                >
                  {isSubmittingFeedback ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
