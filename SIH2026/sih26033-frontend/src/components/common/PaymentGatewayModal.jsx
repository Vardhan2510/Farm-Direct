import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  XMarkIcon,
  CheckCircleIcon,
  CreditCardIcon,
  BanknotesIcon,
  DevicePhoneMobileIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  ArrowPathIcon,
  QrCodeIcon,
  ArrowRightIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { formatCurrency } from '../../utils/helpers';

/**
 * PaymentGatewayModal
 * Complete payment platform simulator handling:
 * - Payment options: UPI, Cards, Cash on Delivery
 * - COD: directly confirms the order immediately
 * - UPI: redirects to UPI platform/app simulator, processes authorization, then confirms order
 * - Cards: redirects to 3D-Secure bank gateway with OTP verification, then confirms order
 * - Failure handling: simulates decline/timeouts with retry, switch to COD, or failure page
 */
export default function PaymentGatewayModal({
  isOpen,
  onClose,
  amount = 0,
  orderTitle = 'Produce Order',
  orderSubtitle = 'FarmDirect Marketplace',
  onPaymentSuccess,
}) {
  const navigate = useNavigate();
  const [selectedMethod, setSelectedMethod] = useState('UPI'); // 'UPI' | 'Card' | 'COD'
  
  // Stages: 'SELECT_METHOD' | 'UPI_REDIRECT' | 'UPI_SUCCESS' | 'CARD_REDIRECT' | 'CARD_OTP' | 'CARD_SUCCESS' | 'COD_CONFIRMING' | 'PAYMENT_FAILED'
  const [stage, setStage] = useState('SELECT_METHOD');
  const [failureReason, setFailureReason] = useState('');
  
  // UPI states
  const [selectedUpiApp, setSelectedUpiApp] = useState('gpay');
  const [upiId, setUpiId] = useState('consumer@okhdfcbank');
  const [upiTimer, setUpiTimer] = useState(3);
  
  // Card states
  const [cardNumber, setCardNumber] = useState('4532 8920 1829 4021');
  const [cardExpiry, setCardExpiry] = useState('08/28');
  const [cardCvv, setCardCvv] = useState('892');
  const [cardName, setCardName] = useState('Priya Sharma');
  const [otpValue, setOtpValue] = useState('482910');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);

  // Reset state whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setStage('SELECT_METHOD');
      setSelectedMethod('UPI');
      setUpiTimer(3);
      setIsVerifyingOtp(false);
    }
  }, [isOpen]);

  // Handle auto-progress for UPI redirection simulation
  useEffect(() => {
    let timer;
    if (stage === 'UPI_REDIRECT') {
      if (upiTimer > 0) {
        timer = setTimeout(() => setUpiTimer((prev) => prev - 1), 1000);
      } else {
        setStage('UPI_SUCCESS');
      }
    }
    return () => clearTimeout(timer);
  }, [stage, upiTimer]);

  // Handler for X button or Continue button on payment approved pop-ups
  const handleCloseOrContinue = () => {
    if (stage === 'UPI_SUCCESS') {
      const txnId = `UPI${Math.floor(10000000 + Math.random() * 90000000)}`;
      onPaymentSuccess({
        paymentMethod: 'UPI',
        paymentStatus: 'Paid',
        transactionId: txnId,
      });
    } else if (stage === 'CARD_SUCCESS') {
      const txnId = `CARD${Math.floor(10000000 + Math.random() * 90000000)}`;
      onPaymentSuccess({
        paymentMethod: 'Card',
        paymentStatus: 'Paid',
        transactionId: txnId,
      });
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  // 1. COD Direct Confirmation
  const handleConfirmCOD = () => {
    setStage('COD_CONFIRMING');
    setTimeout(() => {
      onPaymentSuccess({
        paymentMethod: 'COD',
        paymentStatus: 'Pending',
        transactionId: `COD${Math.floor(100000 + Math.random() * 900000)}`,
      });
    }, 800);
  };

  // 2. Start UPI Platform Redirection
  const handleProceedUPI = () => {
    setUpiTimer(3);
    setStage('UPI_REDIRECT');
  };

  // 3. Start Card Gateway Redirection
  const handleProceedCard = () => {
    setStage('CARD_REDIRECT');
    setTimeout(() => {
      setStage('CARD_OTP');
    }, 1500);
  };

  // Helper: Trigger Payment Failure
  const handleTriggerFailure = (reason = 'Transaction declined by banking network switch or timed out.') => {
    setIsVerifyingOtp(false);
    setFailureReason(reason);
    setStage('PAYMENT_FAILED');
  };

  // 4. Verify Card OTP
  const handleVerifyCardOtp = (e) => {
    e.preventDefault();
    setIsVerifyingOtp(true);
    setTimeout(() => {
      setIsVerifyingOtp(false);
      if (otpValue.trim() !== '482910') {
        handleTriggerFailure('Invalid 3D-Secure Bank OTP. Card verification rejected by issuing bank.');
        return;
      }
      setStage('CARD_SUCCESS');
      setTimeout(() => {
        const txnId = `CARD${Math.floor(10000000 + Math.random() * 90000000)}`;
        onPaymentSuccess({
          paymentMethod: 'Card',
          paymentStatus: 'Paid',
          transactionId: txnId,
        });
      }, 1200);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-farm-900 text-white p-5 flex items-center justify-between shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <LockClosedIcon className="w-4 h-4" />
              </span>
              <h2 className="text-base font-bold text-white tracking-wide">
                {stage === 'SELECT_METHOD' && 'Payment Options & Checkout'}
                {stage === 'UPI_REDIRECT' && 'Redirecting to UPI Platform'}
                {stage === 'UPI_SUCCESS' && 'UPI Payment Approved'}
                {stage === 'CARD_REDIRECT' && 'Connecting to Bank Gateway'}
                {stage === 'CARD_OTP' && '3D Secure Bank Verification'}
                {stage === 'CARD_SUCCESS' && 'Card Payment Authorized'}
                {stage === 'COD_CONFIRMING' && 'Confirming Cash on Delivery'}
                {stage === 'PAYMENT_FAILED' && 'Payment Declined'}
              </h2>
            </div>
            <p className="text-xs text-slate-300 mt-1 flex items-center gap-2">
              <span>{orderTitle}</span>
              <span>•</span>
              <span className="font-semibold text-emerald-300">{formatCurrency(amount)}</span>
            </p>
          </div>
          {['SELECT_METHOD', 'UPI_SUCCESS', 'CARD_SUCCESS', 'PAYMENT_FAILED'].includes(stage) && (
            <button
              type="button"
              onClick={handleCloseOrContinue}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/20 transition-all flex items-center gap-1 font-bold text-xs"
              title={stage === 'SELECT_METHOD' || stage === 'PAYMENT_FAILED' ? 'Close' : 'Continue Farther'}
              aria-label="Close or continue farther"
            >
              {['UPI_SUCCESS', 'CARD_SUCCESS'].includes(stage) && (
                <span className="hidden sm:inline font-semibold text-emerald-300">Continue</span>
              )}
              <XMarkIcon className="w-6 h-6 stroke-2" />
            </button>
          )}
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* ================= STAGE: SELECT METHOD ================= */}
          {stage === 'SELECT_METHOD' && (
            <div className="space-y-4">
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-emerald-800 font-medium block">Total Payable Amount</span>
                  <span className="text-2xl font-black text-emerald-900">{formatCurrency(amount)}</span>
                </div>
                <div className="text-right text-[11px] text-emerald-700">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <ShieldCheckIcon className="w-4 h-4" /> 256-Bit Encrypted
                  </span>
                  <span className="block text-slate-500">Zero Convenience Fee</span>
                </div>
              </div>

              {/* Payment Methods Selection List */}
              <div className="space-y-3">
                {/* 1. UPI Option */}
                <div
                  onClick={() => setSelectedMethod('UPI')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedMethod === 'UPI'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-purple-50 text-purple-700 text-xl">
                        📱
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            UPI (Google Pay, PhonePe, Paytm, BHIM)
                          </span>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Fastest
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Redirects to UPI platform with instant verification
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'UPI'}
                      onChange={() => setSelectedMethod('UPI')}
                      className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Expanded UPI Details */}
                  {selectedMethod === 'UPI' && (
                    <div className="mt-3.5 pt-3.5 border-t border-slate-200/70 space-y-3">
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {[
                          { id: 'gpay', label: 'Google Pay', icon: '🟢' },
                          { id: 'phonepe', label: 'PhonePe', icon: '🟣' },
                          { id: 'paytm', label: 'Paytm', icon: '🔵' },
                          { id: 'bhim', label: 'BHIM UPI', icon: '🇮🇳' },
                        ].map((app) => (
                          <button
                            key={app.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedUpiApp(app.id);
                            }}
                            className={`py-2 px-1 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-all ${
                              selectedUpiApp === app.id
                                ? 'bg-white border-emerald-600 text-emerald-900 shadow-sm ring-1 ring-emerald-500'
                                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-white'
                            }`}
                          >
                            <span>{app.icon}</span>
                            <span className="truncate w-full">{app.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-600">
                          Or Enter Virtual Payment Address (VPA / UPI ID)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. 9849012345@paytm"
                          onClick={(e) => e.stopPropagation()}
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Credit / Debit Cards Option */}
                <div
                  onClick={() => setSelectedMethod('Card')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedMethod === 'Card'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-blue-50 text-blue-700 text-xl">
                        💳
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            Credit / Debit Card
                          </span>
                          <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            Visa / RuPay / MC
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Redirects to Bank 3D-Secure gateway with OTP
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'Card'}
                      onChange={() => setSelectedMethod('Card')}
                      className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Expanded Card Details */}
                  {selectedMethod === 'Card' && (
                    <div
                      className="mt-3.5 pt-3.5 border-t border-slate-200/70 space-y-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                          Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4532 •••• •••• 4021"
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            Expiry Date (MM/YY)
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                            CVV
                          </label>
                          <input
                            type="password"
                            maxLength="4"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value)}
                          placeholder="Name as on card"
                          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Cash on Delivery (COD) */}
                <div
                  onClick={() => setSelectedMethod('COD')}
                  className={`p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                    selectedMethod === 'COD'
                      ? 'border-emerald-600 bg-emerald-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700 text-xl">
                        💵
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900">
                            Cash on Delivery (COD)
                          </span>
                          <span className="text-[10px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                            Direct Confirmation
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Directly confirms order; pay cash or UPI at delivery doorstep
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selectedMethod === 'COD'}
                      onChange={() => setSelectedMethod('COD')}
                      className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>

              {/* Action Button depending on Selected Option */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-3 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>

                {selectedMethod === 'COD' && (
                  <button
                    type="button"
                    onClick={handleConfirmCOD}
                    className="flex-1 py-3 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Confirm Order (Cash on Delivery)</span>
                    <CheckCircleIcon className="w-4 h-4" />
                  </button>
                )}

                {selectedMethod === 'UPI' && (
                  <button
                    type="button"
                    onClick={handleProceedUPI}
                    className="flex-1 py-3 px-5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Proceed to UPI Gateway • {formatCurrency(amount)}</span>
                    <ArrowPathIcon className="w-4 h-4" />
                  </button>
                )}

                {selectedMethod === 'Card' && (
                  <button
                    type="button"
                    onClick={handleProceedCard}
                    className="flex-1 py-3 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Proceed to Card Gateway • {formatCurrency(amount)}</span>
                    <ArrowPathIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* ================= STAGE: UPI REDIRECTION ================= */}
          {stage === 'UPI_REDIRECT' && (
            <div className="py-6 text-center space-y-5 animate-fade-in">
              <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-purple-200 border-t-purple-600 animate-spin" />
                <span className="text-4xl">📱</span>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  Redirecting to UPI Platform...
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 pt-2">
                  Authorizing with {selectedUpiApp.toUpperCase()}
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Connecting securely with NPCI UPI switch to authorize {formatCurrency(amount)}.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 max-w-sm mx-auto space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>VPA ID:</span>
                  <span className="font-mono font-semibold text-slate-800">{upiId}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Merchant:</span>
                  <span className="font-semibold text-slate-800">FarmDirect Bhimavaram Hub</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Amount:</span>
                  <span className="font-black text-emerald-700 text-sm">{formatCurrency(amount)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3 text-xs text-slate-400">
                <span>Auto-verifying in {upiTimer}s</span>
                <button
                  type="button"
                  onClick={() => setUpiTimer(0)}
                  className="text-purple-700 font-bold hover:underline"
                >
                  (Skip Wait)
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() =>
                    handleTriggerFailure(
                      'UPI Session Expired: Authorization timed out or was cancelled by user on UPI app.'
                    )
                  }
                  className="text-rose-600 hover:text-rose-700 font-bold hover:underline"
                >
                  Simulate Failure ⚠️
                </button>
              </div>
            </div>
          )}

          {/* ================= STAGE: UPI SUCCESS ================= */}
          {stage === 'UPI_SUCCESS' && (
            <div className="py-6 text-center space-y-5 animate-scale-up">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-md ring-8 ring-emerald-50">
                ✓
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-100 text-emerald-800">
                  <span>✅</span> UPI Payment Approved
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 pt-1">
                  Payment Successful!
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Payment of <strong className="text-emerald-700 font-bold">{formatCurrency(amount)}</strong> verified via NPCI switch.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-emerald-800 bg-emerald-50 px-3.5 py-1.5 rounded-xl border border-emerald-200">
                <span>Ref: UPI-{Math.floor(10000000 + Math.random() * 90000000)}</span>
              </div>

              <div className="pt-2 max-w-sm mx-auto space-y-2.5">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600">
                  <p className="flex items-center justify-center gap-1.5 text-slate-700 font-semibold">
                    <span>💡</span>
                    <span>Click <strong>'✕' (top right)</strong> or button below to continue farther</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseOrContinue}
                  className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue Farther</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ================= STAGE: CARD REDIRECT ================= */}
          {stage === 'CARD_REDIRECT' && (
            <div className="py-8 text-center space-y-4 animate-fade-in">
              <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin" />
                <span className="text-3xl">💳</span>
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
                  PCI-DSS Bank Gateway
                </span>
                <h3 className="text-lg font-bold text-slate-900 pt-2">
                  Redirecting to Card Issuer Bank...
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Initiating 3D Secure protocol for {formatCurrency(amount)}
                </p>
              </div>
            </div>
          )}

          {/* ================= STAGE: CARD OTP VERIFICATION ================= */}
          {stage === 'CARD_OTP' && (
            <form onSubmit={handleVerifyCardOtp} className="space-y-4 animate-fade-in">
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 text-xs space-y-2">
                <div className="flex items-center justify-between border-b border-blue-200/60 pb-2">
                  <span className="font-bold text-blue-900 flex items-center gap-1.5">
                    🏦 Verified by Visa / RuPay Secure
                  </span>
                  <span className="font-mono text-blue-800 font-bold">{formatCurrency(amount)}</span>
                </div>
                <p className="text-slate-600 text-[11px]">
                  A One Time Password (OTP) has been sent to your registered mobile number ending with <strong>•••654</strong>.
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700">Enter 6-digit Bank OTP</label>
                  <span className="text-[11px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Demo OTP: 482910
                  </span>
                </div>
                <input
                  type="text"
                  maxLength="6"
                  required
                  value={otpValue}
                  onChange={(e) => setOtpValue(e.target.value)}
                  className="w-full text-center text-xl tracking-[0.5em] font-mono py-2.5 border-2 border-slate-300 rounded-xl focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStage('SELECT_METHOD')}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-100"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isVerifyingOtp}
                  className="flex-1 py-2.5 px-5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isVerifyingOtp ? (
                    <>
                      <ArrowPathIcon className="w-4 h-4 animate-spin" />
                      <span>Authorizing with Bank...</span>
                    </>
                  ) : (
                    <span>Authorize & Confirm Payment</span>
                  )}
                </button>
              </div>

              <div className="pt-1 text-center">
                <button
                  type="button"
                  onClick={() =>
                    handleTriggerFailure(
                      'Card issuer decline: 3D Secure transaction rejected (insufficient funds or bank safety lock).'
                    )
                  }
                  className="text-rose-600 hover:text-rose-700 text-xs font-semibold hover:underline"
                >
                  Simulate Bank Decline ⚠️
                </button>
              </div>
            </form>
          )}

          {/* ================= STAGE: CARD SUCCESS ================= */}
          {stage === 'CARD_SUCCESS' && (
            <div className="py-6 text-center space-y-5 animate-scale-up">
              <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto text-4xl shadow-md ring-8 ring-blue-50">
                ✓
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-100 text-blue-800">
                  <span>✅</span> Card Authorized
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 pt-1">
                  Card Payment Approved!
                </h3>
                <p className="text-xs text-slate-500 max-w-xs mx-auto">
                  Bank successfully approved transaction of <strong className="text-blue-700 font-bold">{formatCurrency(amount)}</strong>.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-blue-800 bg-blue-50 px-3.5 py-1.5 rounded-xl border border-blue-200">
                <span>Auth: TXN-{Math.floor(10000000 + Math.random() * 90000000)}</span>
              </div>

              <div className="pt-2 max-w-sm mx-auto space-y-2.5">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs text-slate-600">
                  <p className="flex items-center justify-center gap-1.5 text-slate-700 font-semibold">
                    <span>💡</span>
                    <span>Click <strong>'✕' (top right)</strong> or button below to continue farther</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseOrContinue}
                  className="w-full py-3.5 px-6 rounded-xl bg-blue-700 hover:bg-blue-800 active:bg-blue-900 text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Continue Farther</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ================= STAGE: COD CONFIRMING ================= */}
          {stage === 'COD_CONFIRMING' && (
            <div className="py-8 text-center space-y-4 animate-fade-in">
              <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                <span className="text-3xl">💵</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Confirming Cash on Delivery Order...
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Directly dispatching booking to local Bhimavaram farmers
                </p>
              </div>
            </div>
          )}

          {/* ================= STAGE: PAYMENT FAILED ================= */}
          {stage === 'PAYMENT_FAILED' && (
            <div className="py-5 text-center space-y-4 animate-fade-in">
              <div className="w-18 h-18 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto shadow-inner ring-8 ring-rose-50">
                <XCircleIcon className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-rose-100 text-rose-800">
                  <span>⚠️</span> Payment Failed
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 pt-1">
                  Transaction Declined
                </h3>
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-xl p-3 max-w-sm mx-auto font-medium leading-relaxed">
                  {failureReason || 'Transaction was not approved by your bank / UPI switch.'}
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 max-w-sm mx-auto text-xs text-slate-600 space-y-1.5">
                <div className="flex justify-between font-semibold">
                  <span>Attempted Amount:</span>
                  <span className="text-slate-900 font-extrabold">{formatCurrency(amount)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Account Safety:</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <ShieldCheckIcon className="w-3.5 h-3.5" /> ₹0 Deducted
                  </span>
                </div>
              </div>

              <div className="pt-2 max-w-sm mx-auto space-y-2.5">
                {/* Fallback 1: Switch to COD */}
                <button
                  type="button"
                  onClick={handleConfirmCOD}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <BanknotesIcon className="w-4 h-4" />
                  <span>Switch to Cash on Delivery (Pay at Doorstep)</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setStage('SELECT_METHOD');
                      setOtpValue('482910');
                    }}
                    className="py-2.5 px-3 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ArrowPathIcon className="w-3.5 h-3.5" />
                    <span>Try Again</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate('/payment-failure', {
                        state: {
                          amount,
                          paymentMethod: selectedMethod,
                          failureReason: failureReason || 'Transaction declined by bank switch.',
                          transactionId: `TXN-FAIL-${Math.floor(100000 + Math.random() * 900000)}`,
                        },
                      });
                    }}
                    className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1"
                  >
                    <span>Full Details Page →</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
