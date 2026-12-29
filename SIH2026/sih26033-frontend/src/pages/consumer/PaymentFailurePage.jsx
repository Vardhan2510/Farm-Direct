import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { formatCurrency, formatDateTime } from '../../utils/helpers';
import {
  XCircleIcon,
  ArrowPathIcon,
  BanknotesIcon,
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@heroicons/react/24/outline';

/**
 * PaymentFailurePage Component
 * Rendered when a consumer or buyer payment transaction fails.
 * Explains failure cause, confirms no deduction, and provides instant fallback
 * (e.g., Switch to Cash on Delivery or Retry Payment).
 */
export default function PaymentFailurePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, clearCart } = useCart();

  const state = location.state || {};
  const amount = state.amount || 480;
  const paymentMethod = state.paymentMethod || 'UPI';
  const failureReason =
    state.failureReason ||
    'Transaction declined by issuing bank / UPI network switch timed out.';
  const txnId = state.transactionId || `TXN-FAIL-${Math.floor(100000 + Math.random() * 900000)}`;
  const orderPayload = state.orderPayload;

  const [isConvertingToCOD, setIsConvertingToCOD] = useState(false);

  // Fallback: Convert to Cash on Delivery so user doesn't lose produce
  const handleSwitchToCOD = async () => {
    setIsConvertingToCOD(true);
    try {
      const now = new Date().toISOString();
      const codPayload = orderPayload || {
        type: 'consumer',
        buyerName: user?.name || 'Priya Sharma',
        buyerPhone: user?.phone || '+91 98490 87654',
        buyerAddress: 'J.P. Road, Near Someswara Temple, Bhimavaram, Andhra Pradesh - 534202',
        items: items.length > 0 ? items : [
          {
            productId: 'P001',
            productName: 'Fresh Vine Tomatoes',
            qtyKg: 5,
            pricePerKg: 28,
            farmerName: 'Ravi Kumar',
            farmerVillage: 'Bhimavaram',
          },
        ],
        totalAmount: amount,
        deliveryCost: 40,
        platformFee: 0,
        deliverySlot: 'Morning (07:00 AM - 10:00 AM)',
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        collectionPoint: 'Bhimavaram Central Agri Hub',
      };

      const res = await api.createOrder({
        ...codPayload,
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
      });

      clearCart();
      if (res && res.success && res.data) {
        navigate(`/tracking/${res.data.id}`);
      } else {
        navigate('/orders');
      }
    } catch (err) {
      console.error('Failed to convert to COD:', err);
      navigate('/orders');
    } finally {
      setIsConvertingToCOD(false);
    }
  };

  return (
    <div className="min-h-[85vh] bg-slate-50/70 py-8 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl overflow-hidden animate-fade-in">
        {/* Header Alert Banner */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 p-6 text-white text-center relative">
          <div className="w-18 h-18 bg-white/20 backdrop-blur-xs rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner ring-4 ring-white/30">
            <XCircleIcon className="w-12 h-12 text-white" />
          </div>
          <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full bg-black/20 text-white/90 inline-block mb-1">
            Transaction Declined
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Payment Failed
          </h1>
          <p className="text-xs sm:text-sm text-red-100 mt-1 max-w-md mx-auto">
            Your payment attempt could not be authorized by the banking gateway.
          </p>
        </div>

        {/* Details Card */}
        <div className="p-6 sm:p-7 space-y-5">
          {/* Zero deduction assurance */}
          <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-start gap-3">
            <ShieldCheckIcon className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs text-emerald-900">
              <span className="font-bold block">No money was deducted from your account</span>
              <p className="text-[11px] text-emerald-800 mt-0.5">
                If your bank debited the amount, it will be automatically refunded within 2 business hours by NPCI/bank switch.
              </p>
            </div>
          </div>

          {/* Failure Summary Table */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70 space-y-2.5 text-xs">
            <div className="flex justify-between items-center text-slate-600">
              <span>Attempted Amount:</span>
              <span className="text-base font-extrabold text-slate-900">
                {formatCurrency(amount)}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Payment Method:</span>
              <span className="font-semibold text-slate-800 uppercase">
                {paymentMethod === 'UPI' ? '📱 UPI (Google Pay / PhonePe)' : '💳 Credit/Debit Card'}
              </span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Transaction Reference:</span>
              <span className="font-mono font-semibold text-slate-800">{txnId}</span>
            </div>
            <div className="flex justify-between items-center text-slate-600">
              <span>Time of Attempt:</span>
              <span className="text-slate-700">{formatDateTime(new Date().toISOString())}</span>
            </div>
            <div className="pt-2 border-t border-slate-200 flex flex-col gap-1">
              <span className="text-slate-500 font-medium">Failure Reason:</span>
              <span className="text-red-700 font-semibold bg-red-50 p-2 rounded-xl border border-red-100">
                {failureReason}
              </span>
            </div>
          </div>

          {/* Common Reasons Checklist */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ExclamationTriangleIcon className="w-4 h-4 text-amber-500" />
              <span>Common Reasons for Decline</span>
            </h4>
            <ul className="text-xs text-slate-600 space-y-1 pl-4 list-disc marker:text-slate-400">
              <li>Daily UPI transfer limit reached on your banking app.</li>
              <li>Bank 3D-Secure OTP was entered incorrectly or expired.</li>
              <li>Temporary connectivity timeout between bank and NPCI network switch.</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-100 space-y-3">
            {/* Primary Action 1: Switch to Cash on Delivery */}
            <button
              type="button"
              onClick={handleSwitchToCOD}
              disabled={isConvertingToCOD}
              className="w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isConvertingToCOD ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Confirming via Cash on Delivery...</span>
                </>
              ) : (
                <>
                  <BanknotesIcon className="w-5 h-5" />
                  <span>Switch to Cash on Delivery (Pay at Doorstep)</span>
                </>
              )}
            </button>

            {/* Action 2: Retry Payment via Checkout */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="py-3 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowPathIcon className="w-4 h-4 text-slate-600" />
                <span>Retry Payment</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/home')}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                <span>Return to Market</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
