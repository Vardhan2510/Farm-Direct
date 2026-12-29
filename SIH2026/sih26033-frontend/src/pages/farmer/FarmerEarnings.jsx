import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

/**
 * FarmerEarnings Page
 * Passbook, sales volume analytics, and instant bank payout for farmers.
 */
export default function FarmerEarnings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Period selector: 'week' | 'month' | 'all'
  const [period, setPeriod] = useState('week');

  // Withdrawal modal state
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('2450');
  const [isProcessingWithdrawal, setIsProcessingWithdrawal] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Analytics datasets based on period
  const earningsData = {
    week: [
      { name: 'Mon', earnings: 1200, orders: 2 },
      { name: 'Tue', earnings: 2800, orders: 3 },
      { name: 'Wed', earnings: 1850, orders: 2 },
      { name: 'Thu', earnings: 3400, orders: 4 },
      { name: 'Fri', earnings: 2100, orders: 2 },
      { name: 'Sat', earnings: 4200, orders: 5 },
      { name: 'Sun', earnings: 2450, orders: 3 },
    ],
    month: [
      { name: 'Week 1', earnings: 14200, orders: 16 },
      { name: 'Week 2', earnings: 18450, orders: 21 },
      { name: 'Week 3', earnings: 16100, orders: 19 },
      { name: 'Week 4', earnings: 19650, orders: 24 },
    ],
    all: [
      { name: 'May', earnings: 42000, orders: 52 },
      { name: 'Jun', earnings: 56000, orders: 68 },
      { name: 'Jul', earnings: 64500, orders: 74 },
      { name: 'Aug', earnings: 78200, orders: 89 },
      { name: 'Sep', earnings: 48650, orders: 54 },
    ],
  };

  const [orders, setOrders] = useState([]);
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    let isMounted = true;
    const isDemo = user?.email?.includes('ravi');
    const farmerId = user?.farmerId || (isDemo ? 'F001' : user?.id);

    import('../../services/api').then(({ getOrders }) => {
      getOrders({ farmerId })
        .then((res) => {
          if (!isMounted) return;
          const fetchedOrders = (res.success && Array.isArray(res.data)) ? res.data : [];
          setOrders(fetchedOrders);

          if (!isDemo) {
            // For new users: Only delivered & paid orders are recorded in earnings passbook
            const deliveredOrders = fetchedOrders.filter(
              (o) => (o.status || '').toLowerCase() === 'delivered' && (o.paymentStatus || '').toLowerCase() === 'paid'
            );
            const realTxns = deliveredOrders.map((o) => {
              const itemsList = Array.isArray(o.items)
                ? o.items.map((it) => `${it.name || it.productName} (${it.qty || it.qtyKg} kg)`).join(', ')
                : (typeof o.items === 'string' ? o.items : 'Farm Fresh Produce');
              const dStr = o.updatedAt ? new Date(o.updatedAt).toISOString().split('T')[0] : (o.createdAt ? new Date(o.createdAt).toISOString().split('T')[0] : 'Today');
              return {
                id: `TXN-${String(o.id).slice(-4).toUpperCase()}`,
                orderId: o.id,
                date: dStr,
                product: itemsList,
                amount: Number(o.totalPrice || o.totalAmount || 0),
                method: o.paymentMethod === 'ONLINE' ? 'UPI Instant Payout' : 'Direct Bank Settlement',
                status: 'Paid',
              };
            });
            setTransactions(realTxns);
          } else {
            // Retain demo transactions for demo user
            setTransactions([
              {
                id: 'TXN-901',
                orderId: 'ORD001',
                date: '2026-09-03',
                product: 'Fresh Vine Tomatoes (50 kg)',
                amount: 1400,
                method: 'UPI Instant Payout',
                status: 'Paid',
              },
              {
                id: 'TXN-902',
                orderId: 'ORD002',
                date: '2026-09-02',
                product: 'Sona Masoori Rice (150 kg)',
                amount: 8400,
                method: 'Direct Bank Transfer',
                status: 'Paid',
              },
              {
                id: 'TXN-903',
                orderId: 'ORD003',
                date: '2026-09-01',
                product: 'Guntur Green Chilies (30 kg)',
                amount: 2250,
                method: 'UPI Instant Payout',
                status: 'Paid',
              },
              {
                id: 'TXN-904',
                orderId: 'ORD004',
                date: '2026-08-31',
                product: 'Banginapalli Mangoes (60 kg)',
                amount: 6600,
                method: 'Direct Bank Transfer',
                status: 'Pending',
              },
            ]);
          }
        })
        .catch((err) => console.error('Failed to load farmer orders for earnings:', err))
        .finally(() => {
          if (isMounted) setLoading(false);
        });
    });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const isDemoUser = user?.email?.includes('ravi');

  // Compute live KPIs for new farmers or use demo KPIs for demo account
  const deliveredOrders = orders.filter(
    (o) => (o.status || '').toLowerCase() === 'delivered' && (o.paymentStatus || '').toLowerCase() === 'paid'
  );
  const pendingOrders = orders.filter(
    (o) => ['placed', 'confirmed', 'farmers matched', 'in transit', 'out for delivery', 'pickup in progress'].includes((o.status || '').toLowerCase())
  );

  const realDeliveredTotal = deliveredOrders.reduce((sum, o) => sum + Number(o.totalPrice || o.totalAmount || 0), 0);
  const realPendingTotal = pendingOrders.reduce((sum, o) => sum + Number(o.totalPrice || o.totalAmount || 0), 0);

  // Dynamic KPI summaries
  const kpiSummaries = isDemoUser
    ? {
        week: { totalEarnings: 18000, pendingPayments: 3200, completedSales: 21, averagePrice: 38 },
        month: { totalEarnings: 68400, pendingPayments: 4850, completedSales: 80, averagePrice: 42 },
        all: { totalEarnings: 288750, pendingPayments: 4850, completedSales: 337, averagePrice: 44 },
      }
    : {
        week: { totalEarnings: realDeliveredTotal, pendingPayments: realPendingTotal, completedSales: deliveredOrders.length, averagePrice: deliveredOrders.length ? 32 : 0 },
        month: { totalEarnings: realDeliveredTotal, pendingPayments: realPendingTotal, completedSales: deliveredOrders.length, averagePrice: deliveredOrders.length ? 32 : 0 },
        all: { totalEarnings: realDeliveredTotal, pendingPayments: realPendingTotal, completedSales: deliveredOrders.length, averagePrice: deliveredOrders.length ? 32 : 0 },
      };

  const currentKpi = kpiSummaries[period] || kpiSummaries.week;

  // Chart data
  const chartDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const dynamicChartData = isDemoUser
    ? [
        { name: 'Mon', earnings: 1200, orders: 2 },
        { name: 'Tue', earnings: 2800, orders: 3 },
        { name: 'Wed', earnings: 1850, orders: 2 },
        { name: 'Thu', earnings: 3400, orders: 4 },
        { name: 'Fri', earnings: 2100, orders: 2 },
        { name: 'Sat', earnings: 4200, orders: 5 },
        { name: 'Sun', earnings: 2450, orders: 3 },
      ]
    : chartDays.map((d) => ({
        name: d,
        earnings: d === 'Sat' ? realDeliveredTotal : 0,
        orders: d === 'Sat' ? deliveredOrders.length : 0,
      }));

  const currentChartData = dynamicChartData;

  const handleConfirmWithdrawal = () => {
    setIsProcessingWithdrawal(true);
    setTimeout(() => {
      setIsProcessingWithdrawal(false);
      setIsWithdrawOpen(false);
      showToast(
        `₹${withdrawAmount} successfully transferred to your linked SBI account!`
      );
      // Prepend withdrawal transaction
      setTransactions((prev) => [
        {
          id: `TXN-${Math.floor(100 + Math.random() * 900)}`,
          orderId: 'PAYOUT',
          date: new Date().toISOString().split('T')[0],
          product: 'Wallet Payout to Bank A/C',
          amount: Number(withdrawAmount),
          method: 'SBI Direct Transfer',
          status: 'Paid',
        },
        ...prev,
      ]);
    }, 1200);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3500);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-2 text-sm font-semibold animate-slide-up">
          <span>💰</span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span>My Earnings</span>
            <span className="text-2xl">💰</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Transparent passbook, direct zero-commission earnings & bank settlement
          </p>
        </div>

        {/* Period Selector */}
        <div className="flex items-center gap-1 bg-white border border-slate-200 p-1 rounded-2xl shadow-sm text-xs self-start sm:self-auto">
          {[
            { id: 'week', label: 'This Week' },
            { id: 'month', label: 'This Month' },
            { id: 'all', label: 'All Time' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPeriod(item.id)}
              className={`px-3.5 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                period === item.id
                  ? 'bg-farm-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Loading farm earnings report..." />
        </div>
      ) : (
        <>
          {/* KPI Cards Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Total Earnings */}
            <div className="bg-emerald-50/80 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
              <span className="text-xs font-semibold text-emerald-800 uppercase block">
                Total Earnings
              </span>
              <div className="text-2xl sm:text-3xl font-black text-emerald-800 mt-1">
                ₹{currentKpi.totalEarnings.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-emerald-700 font-semibold mt-1 block">
                100% direct to farmer
              </span>
            </div>

            {/* Pending Payments */}
            <div className="bg-amber-50/80 border-2 border-amber-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
              <span className="text-xs font-semibold text-amber-800 uppercase block">
                Pending Payments
              </span>
              <div className="text-2xl sm:text-3xl font-black text-amber-800 mt-1">
                ₹{currentKpi.pendingPayments.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-amber-700 font-semibold mt-1 block">
                Clearing on delivery
              </span>
            </div>

            {/* Completed Sales */}
            <div className="bg-blue-50/80 border-2 border-blue-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
              <span className="text-xs font-semibold text-blue-800 uppercase block">
                Completed Sales
              </span>
              <div className="text-2xl sm:text-3xl font-black text-blue-800 mt-1">
                {currentKpi.completedSales}
              </div>
              <span className="text-[11px] text-blue-700 font-semibold mt-1 block">
                Bhimavaram buyers
              </span>
            </div>

            {/* Average Price */}
            <div className="bg-purple-50/80 border-2 border-purple-200 rounded-2xl p-4 sm:p-5 text-left shadow-sm">
              <span className="text-xs font-semibold text-purple-800 uppercase block">
                Average Price
              </span>
              <div className="text-2xl sm:text-3xl font-black text-purple-800 mt-1">
                ₹{currentKpi.averagePrice}/kg
              </div>
              <span className="text-[11px] text-purple-700 font-semibold mt-1 block">
                +18% above mandi average
              </span>
            </div>
          </div>

          {/* Bar Chart Section using Recharts */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Revenue Trend ({period === 'week' ? 'Daily' : period === 'month' ? 'Weekly' : 'Monthly'})
                </h2>
                <p className="text-xs text-slate-500">
                  Net earnings in Indian Rupees (₹) across scheduled sales
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span className="w-3 h-3 rounded bg-farm-600 inline-block" />
                <span>Sales Revenue (₹)</span>
              </div>
            </div>

            <div className="w-full h-72 sm:h-80 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={currentChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${val / 1000}k` : val}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderRadius: '12px',
                      color: '#ffffff',
                      border: 'none',
                      fontSize: '12px',
                    }}
                    formatter={(value) => [`₹${Number(value).toLocaleString('en-IN')}`, 'Earnings']}
                  />
                  <Bar dataKey="earnings" radius={[8, 8, 0, 0]} fill="#16a34a">
                    {currentChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={index === currentChartData.length - 1 ? '#15803d' : '#22c55e'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Grid: Bank Account Payout Info (Left) & Recent Transactions (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Linked Bank Account & Payout (5 cols) */}
            <div className="lg:col-span-5 bg-gradient-to-br from-farm-900 via-farm-800 to-emerald-950 text-white rounded-3xl p-6 sm:p-7 shadow-lg space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Direct Bank Settlement
                </span>
                <span className="text-xs bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 px-2.5 py-0.5 rounded-full font-bold">
                  Verified KYC ✓
                </span>
              </div>

              <div>
                <span className="text-xs text-farm-200">Available for Instant Payout</span>
                <div className="text-3xl font-black text-white mt-0.5">
                  ₹{(isDemoUser ? 2450 : realDeliveredTotal).toLocaleString('en-IN')}.00
                </div>
              </div>

              {/* Bank card details */}
              <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-farm-200">Bank Name</span>
                  <strong className="font-semibold text-white">State Bank of India (SBI)</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-farm-200">Account Number</span>
                  <strong className="font-semibold text-white">•••• •••• •••• 4892</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-farm-200">IFSC Code</span>
                  <strong className="font-semibold text-white">SBIN0001234 (Bhimavaram Main)</strong>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-farm-200">Beneficiary Name</span>
                  <strong className="font-semibold text-white">{user?.name || 'Farmer Member'}</strong>
                </div>
              </div>

              <button
                type="button"
                disabled={(!isDemoUser && realDeliveredTotal <= 0)}
                onClick={() => {
                  setWithdrawAmount(String(isDemoUser ? 2450 : realDeliveredTotal));
                  setIsWithdrawOpen(true);
                }}
                className={`w-full font-black py-3.5 px-4 rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 text-sm cursor-pointer ${
                  (!isDemoUser && realDeliveredTotal <= 0)
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : 'bg-emerald-500 hover:bg-emerald-400 active:bg-emerald-600 text-slate-950'
                }`}
              >
                <ArrowDownTrayIcon className="w-5 h-5" />
                <span>Withdraw Payout to Bank (₹{(isDemoUser ? 2450 : realDeliveredTotal).toLocaleString('en-IN')})</span>
              </button>

              <p className="text-[11px] text-farm-300 text-center">
                Instant IMPS / UPI 24x7 settlements with zero transaction fees.
              </p>
            </div>

            {/* Right: Recent Transactions List (7 cols) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
              <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center justify-between">
                <span>Recent Transactions (ఇటీవలి చెల్లింపులు)</span>
                <span className="text-xs text-farm-700 font-semibold cursor-pointer">
                  Download Statement 📄
                </span>
              </h2>

              {transactions.length === 0 ? (
                <div className="text-center py-10 px-4 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <div className="w-12 h-12 mx-auto bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center text-xl mb-2">
                    💰
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">No Earnings Recorded Yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Earnings start from zero for new farmers. Once you accept an order, fulfill the harvest, and delivery is confirmed, payment will be credited to your passbook on that day.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {transactions.map((txn) => (
                    <div
                      key={txn.id}
                      className="py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/60 rounded-xl px-2 transition-colors"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-sm">
                            {txn.product}
                          </span>
                          <StatusBadge status={txn.status} size="sm" />
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                          <span>{txn.date}</span>
                          <span>•</span>
                          <span>{txn.method}</span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-base font-black text-farm-700 block">
                          +{formatCurrency(txn.amount)}
                        </span>
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">
                          #{txn.id}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* Payout Withdrawal Confirmation Modal */}
      {isWithdrawOpen && (
        <Modal
          isOpen={isWithdrawOpen}
          onClose={() => setIsWithdrawOpen(false)}
          title="Confirm Instant Bank Withdrawal"
          footer={
            <div className="flex items-center justify-end gap-3 w-full">
              <button
                type="button"
                onClick={() => setIsWithdrawOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmWithdrawal}
                disabled={isProcessingWithdrawal}
                className="px-5 py-2.5 rounded-xl bg-farm-600 text-white text-xs font-bold hover:bg-farm-700 flex items-center gap-1.5 shadow-sm"
              >
                {isProcessingWithdrawal ? 'Transferring...' : 'Confirm Transfer (₹2,450) ⚡'}
              </button>
            </div>
          }
        >
          <div className="space-y-4 py-2 text-sm text-slate-700">
            <p className="text-xs text-slate-600">
              The payout will be credited immediately via UPI / IMPS to:
            </p>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <p>Bank: <strong>State Bank of India</strong></p>
              <p>A/C: <strong>•••• •••• 4892</strong></p>
              <p>Branch: <strong>Bhimavaram Town</strong></p>
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Payout Amount (₹):
                </label>
                <input
                  type="number"
                  min="100"
                  max="2450"
                  value={withdrawAmount}
                  onChange={(e) => setWithdrawAmount(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-1.5 font-bold text-farm-700 text-sm focus:ring-2 focus:ring-farm-500"
                />
              </div>
            </div>

            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
              <strong>Zero Deduction Guarantee:</strong> 100% of your earnings go to your bank account without broker cuts.
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
