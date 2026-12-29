import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCurrency } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  ArrowTrendingUpIcon,
  CalendarDaysIcon,
  ScaleIcon,
  CurrencyRupeeIcon,
  TruckIcon,
  SparklesIcon,
  ChevronDownIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';

// Mock datasets across date ranges
const ANALYTICS_DATA = {
  'This Week': {
    demandSupplyTrend: [
      { label: 'Mon', demandKg: 2400, supplyKg: 2100 },
      { label: 'Tue', demandKg: 3100, supplyKg: 2900 },
      { label: 'Wed', demandKg: 2800, supplyKg: 3000 },
      { label: 'Thu', demandKg: 3800, supplyKg: 3600 },
      { label: 'Fri', demandKg: 4200, supplyKg: 4000 },
      { label: 'Sat', demandKg: 5100, supplyKg: 4900 },
      { label: 'Sun', demandKg: 4600, supplyKg: 4700 },
    ],
    farmerEarningsTrend: [
      { label: 'Mon', directEarnings: 82000, mandiBenchmark: 68000 },
      { label: 'Tue', directEarnings: 105000, mandiBenchmark: 88000 },
      { label: 'Wed', directEarnings: 94000, mandiBenchmark: 79000 },
      { label: 'Thu', directEarnings: 128000, mandiBenchmark: 104000 },
      { label: 'Fri', directEarnings: 142000, mandiBenchmark: 116000 },
      { label: 'Sat', directEarnings: 175000, mandiBenchmark: 142000 },
      { label: 'Sun', directEarnings: 158000, mandiBenchmark: 129000 },
    ],
  },
  'This Month': {
    demandSupplyTrend: [
      { label: 'Wk 1 (Aug)', demandKg: 14200, supplyKg: 13500 },
      { label: 'Wk 2 (Aug)', demandKg: 16800, supplyKg: 15900 },
      { label: 'Wk 3 (Aug)', demandKg: 19400, supplyKg: 18800 },
      { label: 'Wk 4 (Sep)', demandKg: 24000, supplyKg: 23200 },
    ],
    farmerEarningsTrend: [
      { label: 'Wk 1', directEarnings: 480000, mandiBenchmark: 395000 },
      { label: 'Wk 2', directEarnings: 560000, mandiBenchmark: 460000 },
      { label: 'Wk 3', directEarnings: 640000, mandiBenchmark: 525000 },
      { label: 'Wk 4', directEarnings: 790000, mandiBenchmark: 645000 },
    ],
  },
  'This Quarter': {
    demandSupplyTrend: [
      { label: 'Jul 2026', demandKg: 58000, supplyKg: 54000 },
      { label: 'Aug 2026', demandKg: 72000, supplyKg: 69000 },
      { label: 'Sep 2026', demandKg: 91000, supplyKg: 87500 },
    ],
    farmerEarningsTrend: [
      { label: 'Jul 2026', directEarnings: 1950000, mandiBenchmark: 1600000 },
      { label: 'Aug 2026', directEarnings: 2420000, mandiBenchmark: 1980000 },
      { label: 'Sep 2026', directEarnings: 3080000, mandiBenchmark: 2510000 },
    ],
  },
};

const TOP_PRODUCTS = [
  { product: 'Rice (Sona Masoori)', volumeKg: 8500, share: 34 },
  { product: 'Vine Tomato', volumeKg: 4800, share: 19 },
  { product: 'Country Onion', volumeKg: 3900, share: 15 },
  { product: 'Tender Coconut', volumeKg: 3200, share: 13 },
  { product: 'Banginapalli Mango', volumeKg: 2400, share: 10 },
  { product: 'Guntur Green Chili', volumeKg: 1600, share: 6 },
];

const ROUTE_EFFICIENCY = [
  { route: 'Bhimavaram - Palakollu', capacityPct: 82, savingsPct: 35 },
  { route: 'Bhimavaram - Tanuku Axis', capacityPct: 92, savingsPct: 38 },
  { route: 'Bhimavaram - Narsapur Corridor', capacityPct: 88, savingsPct: 34 },
  { route: 'Urban Central - SRKR Cluster', capacityPct: 77, savingsPct: 31 },
];

const COMMODITY_SUMMARY = [
  { product: 'Tomato (Vine & Hybrid)', demandKg: 5200, supplyKg: 4800, matchRate: 92, avgPrice: 26 },
  { product: 'Rice (BPT 5204)', demandKg: 9000, supplyKg: 8500, matchRate: 94, avgPrice: 54 },
  { product: 'Country Red Onion', demandKg: 4100, supplyKg: 3900, matchRate: 95, avgPrice: 30 },
  { product: 'Guntur Green Chili', demandKg: 1750, supplyKg: 1600, matchRate: 91, avgPrice: 72 },
  { product: 'Banginapalli Mango', demandKg: 2600, supplyKg: 2400, matchRate: 92, avgPrice: 105 },
  { product: 'Tender Coconut', demandKg: 3400, supplyKg: 3200, matchRate: 94, avgPrice: 35 },
  { product: 'Yelakki Banana', demandKg: 2800, supplyKg: 2500, matchRate: 89, avgPrice: 40 },
  { product: 'Country Drumstick', demandKg: 1400, supplyKg: 1300, matchRate: 93, avgPrice: 48 },
  { product: 'Striped Brinjal', demandKg: 1650, supplyKg: 1500, matchRate: 91, avgPrice: 24 },
  { product: 'Red Papaya', demandKg: 1800, supplyKg: 1700, matchRate: 94, avgPrice: 28 },
];

export default function SystemAnalytics() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState('This Week'); // 'This Week' | 'This Month' | 'This Quarter'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 400);
    return () => clearTimeout(timer);
  }, [dateRange]);

  const currentDataset = ANALYTICS_DATA[dateRange] || ANALYTICS_DATA['This Week'];

  // Summary Metrics
  const totalDemand = useMemo(() => {
    return currentDataset.demandSupplyTrend.reduce((sum, d) => sum + d.demandKg, 0);
  }, [currentDataset]);

  const totalSupply = useMemo(() => {
    return currentDataset.demandSupplyTrend.reduce((sum, d) => sum + d.supplyKg, 0);
  }, [currentDataset]);

  const fulfillmentRate = Math.round((totalSupply / (totalDemand || 1)) * 100);

  const totalEarnings = useMemo(() => {
    return currentDataset.farmerEarningsTrend.reduce((sum, d) => sum + d.directEarnings, 0);
  }, [currentDataset]);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
        <LoadingSpinner size="lg" color="text-farm-600" />
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Computing platform analytics & mandi trade correlations...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header with Date Range Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Platform Analytics 📈
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Macro supply-demand equilibrium, farmer income elevation, and pooled logistics metrics in West Godavari.
          </p>
        </div>

        {/* Date Range Selector Pill */}
        <div className="inline-flex items-center p-1 rounded-2xl bg-slate-100 border border-slate-200">
          {['This Week', 'This Month', 'This Quarter'].map((range) => (
            <button
              key={range}
              onClick={() => setDateRange(range)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                dateRange === range
                  ? 'bg-white text-farm-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
      </div>

      {/* Highlights Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Gross Demand Volume
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {totalDemand.toLocaleString('en-IN')} kg
          </span>
          <span className="text-xs font-medium text-slate-500 mt-0.5 block">
            Procurement requests
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Delivered Supply
          </span>
          <span className="text-2xl font-black text-farm-700 mt-1 block">
            {totalSupply.toLocaleString('en-IN')} kg
          </span>
          <span className="text-xs font-medium text-emerald-700 mt-0.5 block">
            {fulfillmentRate}% fulfillment rate
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Farmer Direct Earnings
          </span>
          <span className="text-2xl font-black text-slate-900 mt-1 block">
            {formatCurrency(totalEarnings)}
          </span>
          <span className="text-xs font-medium text-farm-700 mt-0.5 block">
            +18% higher than local mandi
          </span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Avg Logistics Savings
          </span>
          <span className="text-2xl font-black text-amber-600 mt-1 block">
            35%
          </span>
          <span className="text-xs font-medium text-slate-500 mt-0.5 block">
            Via EV route consolidation
          </span>
        </div>
      </div>

      {/* Charts Grid 1: Demand vs Supply Area & Top Products Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Demand vs Supply Trend (Area Chart) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Demand vs Supply Trend
              </h2>
              <p className="text-xs text-slate-500">
                Overlapping volume comparison across {dateRange.toLowerCase()}
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-farm-50 text-farm-700 rounded-full border border-farm-200">
              Balanced Corridor
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={currentDataset.demandSupplyTrend}
                margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorDemand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorSupply" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} tickFormatter={(v) => `${v}kg`} />
                <Tooltip
                  formatter={(val, name) => [`${val.toLocaleString()} kg`, name]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Area
                  type="monotone"
                  dataKey="demandKg"
                  name="Buyer Demand (kg)"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorDemand)"
                />
                <Area
                  type="monotone"
                  dataKey="supplyKg"
                  name="Farmer Supply (kg)"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorSupply)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Top Products by Volume (Bar Chart) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Top Products by Volume
              </h2>
              <p className="text-xs text-slate-500">
                Highest traded commodities in kilograms
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              West Godavari Hub
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={TOP_PRODUCTS}
                margin={{ top: 10, right: 20, left: 10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="product"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={(val) => val.split(' ')[0]}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val) => [`${val.toLocaleString()} kg`, 'Total Volume']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Bar dataKey="volumeKg" name="Volume (kg)" fill="#15803d" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Grid 2: Farmer Earnings Trend Line & Route Efficiency Horizontal Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 3: Farmer Earnings Trend (Line Chart) */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Farmer Earnings Trend
              </h2>
              <p className="text-xs text-slate-500">
                Direct farm gate payout (₹) vs estimated traditional mandi net realizations
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200">
              +18% Net Surge
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={currentDataset.farmerEarningsTrend}
                margin={{ top: 10, right: 20, left: 15, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis
                  stroke="#64748b"
                  fontSize={12}
                  tickLine={false}
                  tickFormatter={(val) => `₹${val / 1000}k`}
                />
                <Tooltip
                  formatter={(val) => [formatCurrency(val), '']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Line
                  type="monotone"
                  dataKey="directEarnings"
                  name="FarmDirect Payout (₹)"
                  stroke="#16a34a"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#16a34a' }}
                />
                <Line
                  type="monotone"
                  dataKey="mandiBenchmark"
                  name="Traditional Mandi (₹)"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={{ r: 3, fill: '#94a3b8' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 4: Horizontal Bar: Route Efficiency Metrics */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Route Efficiency Metrics
              </h2>
              <p className="text-xs text-slate-500">
                Vehicle capacity utilization (%) and logistics cost savings (%) by corridor
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-0.5 bg-purple-50 text-purple-700 rounded-full border border-purple-200">
              EV Fleet
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={ROUTE_EFFICIENCY}
                margin={{ top: 10, right: 30, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" stroke="#64748b" domain={[0, 100]} unit="%" fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="route"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  width={140}
                />
                <Tooltip
                  formatter={(val, name) => [`${val}%`, name]}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Legend verticalAlign="top" height={36} iconType="circle" />
                <Bar dataKey="capacityPct" name="Capacity Utilization %" fill="#0284c7" radius={[0, 6, 6, 0]} />
                <Bar dataKey="savingsPct" name="Pooled Savings %" fill="#16a34a" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Summary Table: Product | Total Demand (kg) | Total Supply (kg) | Match Rate | Avg Price */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Godavari Commodity Procurement Summary
            </h2>
            <p className="text-xs text-slate-500">
              Aggregated supply-demand fulfillment and average trading price per kilogram
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500">
            10 Tracked Commodities
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-200/80">
              <tr>
                <th className="py-3 px-4">Product / Commodity</th>
                <th className="py-3 px-4 text-right">Total Demand (kg)</th>
                <th className="py-3 px-4 text-right">Total Supply (kg)</th>
                <th className="py-3 px-4 text-center">Match Rate (%)</th>
                <th className="py-3 px-4 text-right">Avg Price (₹/kg)</th>
                <th className="py-3 px-4 text-center">Market Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMMODITY_SUMMARY.map((row) => (
                <tr key={row.product} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-farm-500"></span>
                    {row.product}
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-700">
                    {row.demandKg.toLocaleString()} kg
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-farm-800">
                    {row.supplyKg.toLocaleString()} kg
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full font-bold text-[11px] ${
                        row.matchRate >= 92
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {row.matchRate}%
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900 text-sm">
                    {formatCurrency(row.avgPrice)}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="text-[11px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      Balanced
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
