import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { getAggregatedDemand } from '../../services/api';

// Initial dataset of toggleable consumer orders & bulk demands
const INITIAL_ORDERS = [
  {
    id: 'ord-c1',
    type: 'consumer',
    buyer: 'Priya',
    role: 'Household Consumer',
    location: 'Bhimavaram Town (J.P. Road)',
    enabled: true,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: '🛒',
    items: [
      { product: 'Tomato', qty: 5, unit: 'kg' },
      { product: 'Onion', qty: 3, unit: 'kg' },
    ],
  },
  {
    id: 'ord-c2',
    type: 'consumer',
    buyer: 'Satya',
    role: 'Household Consumer',
    location: 'Bhimavaram (Mavullamma Temple Area)',
    enabled: true,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: '🛒',
    items: [
      { product: 'Tomato', qty: 2, unit: 'kg' },
      { product: 'Rice', qty: 5, unit: 'kg' },
    ],
  },
  {
    id: 'ord-c3',
    type: 'consumer',
    buyer: 'Meera',
    role: 'Household Consumer',
    location: 'West Bhimavaram (Chinna Amiram)',
    enabled: true,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    icon: '🛒',
    items: [
      { product: 'Tomato', qty: 8, unit: 'kg' },
      { product: 'Chili', qty: 2, unit: 'kg' },
    ],
  },
  {
    id: 'ord-b1',
    type: 'bulk',
    buyer: 'FreshMart Supermarket',
    role: 'Retail Supermarket Chain',
    location: 'Bhimavaram Commercial Hub',
    enabled: true,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
    icon: '🏢',
    items: [
      { product: 'Tomato', qty: 100, unit: 'kg' },
    ],
  },
  {
    id: 'ord-b2',
    type: 'bulk',
    buyer: 'SRKR Engineering Hostel',
    role: 'Institutional Mess',
    location: 'SRKR College Road, Bhimavaram',
    enabled: true,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
    icon: '🏫',
    items: [
      { product: 'Rice', qty: 50, unit: 'kg' },
      { product: 'Onion', qty: 30, unit: 'kg' },
    ],
  },
  {
    id: 'ord-b3',
    type: 'bulk',
    buyer: 'Hotel Vijaya Grand',
    role: 'Hospitality Partner',
    location: 'Bhimavaram Main Bypass',
    enabled: true,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
    icon: '🏨',
    items: [
      { product: 'Tomato', qty: 25, unit: 'kg' },
      { product: 'Chili', qty: 15, unit: 'kg' },
    ],
  },
];

// Available Farmer Supply in West Godavari Cluster
const FARMER_SUPPLIERS = [
  {
    id: 'farm-1',
    name: 'Ravi Kumar',
    village: 'Bhimavaram',
    distance: '3.5 km',
    product: 'Tomato',
    capacityKg: 50,
    pricePerKg: 24,
    avatar: '👨‍🌾',
    badge: 'Direct Farm',
    rating: 4.9,
  },
  {
    id: 'farm-2',
    name: 'Suresh Verma',
    village: 'Palakollu',
    distance: '18 km',
    product: 'Rice',
    capacityKg: 200,
    pricePerKg: 42,
    avatar: '🌾',
    badge: 'BPT 5204 Grade A',
    rating: 4.8,
  },
  {
    id: 'farm-3',
    name: 'Lakshmi Devi',
    village: 'Tanuku',
    distance: '24 km',
    product: 'Tomato',
    capacityKg: 80,
    pricePerKg: 22,
    avatar: '👩‍🌾',
    badge: 'ZBNF Natural',
    rating: 4.9,
  },
  {
    id: 'farm-4',
    name: 'Venkata Rao',
    village: 'Narsapur',
    distance: '22 km',
    product: 'Onion',
    capacityKg: 60,
    pricePerKg: 30,
    avatar: '🧅',
    badge: 'Bellary Grade 1',
    rating: 4.7,
  },
  {
    id: 'farm-5',
    name: 'Padma Reddy',
    village: 'Tadepalligudem',
    distance: '26 km',
    product: 'Green Chili',
    productMatchKey: 'Chili',
    capacityKg: 40,
    pricePerKg: 60,
    avatar: '🌶️',
    badge: 'G4 Spiced',
    rating: 4.9,
  },
  {
    id: 'farm-6',
    name: 'Gopi Krishna',
    village: 'Attili',
    distance: '14 km',
    product: 'Tomato',
    capacityKg: 30,
    pricePerKg: 25,
    avatar: '🍅',
    badge: 'Fresh Pick',
    rating: 4.6,
  },
];

// Fair Price Breakdown benchmarks
const PRICE_BENCHMARKS = [
  {
    product: 'Tomato',
    emoji: '🍅',
    farmerPrice: 23,
    transport: 2.5,
    packaging: 2.0,
    platformFee: 2.5,
    farmDirectPrice: 30,
    marketPrice: 40,
    savingsPercent: 25,
    unit: 'kg',
  },
  {
    product: 'Rice',
    emoji: '🌾',
    farmerPrice: 42,
    transport: 3.0,
    packaging: 2.0,
    platformFee: 3.0,
    farmDirectPrice: 50,
    marketPrice: 65,
    savingsPercent: 23,
    unit: 'kg',
  },
  {
    product: 'Onion',
    emoji: '🧅',
    farmerPrice: 30,
    transport: 2.0,
    packaging: 1.5,
    platformFee: 2.5,
    farmDirectPrice: 36,
    marketPrice: 48,
    savingsPercent: 25,
    unit: 'kg',
  },
  {
    product: 'Chili',
    emoji: '🌶️',
    farmerPrice: 60,
    transport: 3.0,
    packaging: 2.0,
    platformFee: 4.0,
    farmDirectPrice: 69,
    marketPrice: 90,
    savingsPercent: 23,
    unit: 'kg',
  },
];

export default function DemandAggregation() {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [apiData, setApiData] = useState(null);
  const [activeTab, setActiveTab] = useState('all'); // 'all', 'consumer', 'bulk'

  // Fetch backend aggregation telemetry on mount to verify API connectivity
  useEffect(() => {
    let isMounted = true;
    getAggregatedDemand()
      .then((res) => {
        if (isMounted && res.success) {
          setApiData(res.data);
        }
      })
      .catch((err) => {
        console.warn('Backend aggregation service sync skipped, using reactive state:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Toggle single order
  const handleToggleOrder = (id) => {
    setOrders((prev) =>
      prev.map((ord) => (ord.id === id ? { ...ord, enabled: !ord.enabled } : ord))
    );
  };

  // Quick action buttons
  const handleToggleAll = (val) => {
    setOrders((prev) => prev.map((ord) => ({ ...ord, enabled: val })));
  };

  // Aggregated Demand Calculations
  const aggregatedDemand = useMemo(() => {
    const totals = {
      Tomato: { demandKg: 0, orderCount: 0, orders: [] },
      Rice: { demandKg: 0, orderCount: 0, orders: [] },
      Onion: { demandKg: 0, orderCount: 0, orders: [] },
      Chili: { demandKg: 0, orderCount: 0, orders: [] },
    };

    orders.forEach((order) => {
      if (!order.enabled) return;
      order.items.forEach((item) => {
        const prod = item.product;
        if (totals[prod]) {
          totals[prod].demandKg += item.qty;
          totals[prod].orderCount += 1;
          totals[prod].orders.push({
            buyer: order.buyer,
            qty: item.qty,
            type: order.type,
          });
        }
      });
    });

    return totals;
  }, [orders]);

  // Counts of enabled consumer vs bulk orders
  const activeStats = useMemo(() => {
    const activeConsumer = orders.filter((o) => o.enabled && o.type === 'consumer').length;
    const activeBulk = orders.filter((o) => o.enabled && o.type === 'bulk').length;
    const totalWeightKg = Object.values(aggregatedDemand).reduce((sum, d) => sum + d.demandKg, 0);
    return {
      activeConsumer,
      activeBulk,
      totalActiveOrders: activeConsumer + activeBulk,
      totalWeightKg,
    };
  }, [orders, aggregatedDemand]);

  // Supply Mapping and Allocation Engine
  const matchingData = useMemo(() => {
    // 1. Tomato: Supply from Lakshmi (80kg @ 22), Ravi (50kg @ 24), Gopi (30kg @ 25) = 160kg
    const tomatoDemand = aggregatedDemand.Tomato.demandKg;
    const tomatoSupply = 160;
    let tomatoAlloc = [];
    let remainingTomato = tomatoDemand;

    // Allocate lowest cost first (Tanuku: Lakshmi 80kg @ 22)
    const lakshmiAlloc = Math.min(remainingTomato, 80);
    remainingTomato -= lakshmiAlloc;
    if (lakshmiAlloc > 0) {
      tomatoAlloc.push({ farmer: 'Lakshmi Devi (Tanuku)', qty: lakshmiAlloc, max: 80, rate: 22 });
    }

    // Then Bhimavaram direct (Ravi 50kg @ 24)
    const raviAlloc = Math.min(remainingTomato, 50);
    remainingTomato -= raviAlloc;
    if (raviAlloc > 0) {
      tomatoAlloc.push({ farmer: 'Ravi Kumar (Bhimavaram)', qty: raviAlloc, max: 50, rate: 24 });
    }

    // Then Attili (Gopi 30kg @ 25)
    const gopiAlloc = Math.min(remainingTomato, 30);
    remainingTomato -= gopiAlloc;
    if (gopiAlloc > 0) {
      tomatoAlloc.push({ farmer: 'Gopi Krishna (Attili)', qty: gopiAlloc, max: 30, rate: 25 });
    }

    // 2. Rice: Suresh Verma (200kg @ 42)
    const riceDemand = aggregatedDemand.Rice.demandKg;
    const riceSupply = 200;
    const riceAlloc = riceDemand > 0
      ? [{ farmer: 'Suresh Verma (Palakollu)', qty: Math.min(riceDemand, 200), max: 200, rate: 42 }]
      : [];

    // 3. Onion: Venkata Rao (60kg @ 30)
    const onionDemand = aggregatedDemand.Onion.demandKg;
    const onionSupply = 60;
    const onionAlloc = onionDemand > 0
      ? [{ farmer: 'Venkata Rao (Narsapur)', qty: Math.min(onionDemand, 60), max: 60, rate: 30 }]
      : [];

    // 4. Chili: Padma Reddy (40kg @ 60)
    const chiliDemand = aggregatedDemand.Chili.demandKg;
    const chiliSupply = 40;
    const chiliAlloc = chiliDemand > 0
      ? [{ farmer: 'Padma Reddy (Tadepalligudem)', qty: Math.min(chiliDemand, 40), max: 40, rate: 60 }]
      : [];

    const items = [
      {
        product: 'Tomato',
        emoji: '🍅',
        demand: tomatoDemand,
        supply: tomatoSupply,
        orders: aggregatedDemand.Tomato.orderCount,
        allocations: tomatoAlloc,
        matched: tomatoDemand <= tomatoSupply && tomatoDemand > 0,
        status: tomatoDemand === 0 ? 'No Demand' : tomatoDemand <= tomatoSupply ? '✅ Matched' : '⚠️ Shortage',
        fillPct: tomatoSupply > 0 ? Math.min(100, Math.round((tomatoDemand / tomatoSupply) * 100)) : 0,
        color: 'emerald',
      },
      {
        product: 'Rice',
        emoji: '🌾',
        demand: riceDemand,
        supply: riceSupply,
        orders: aggregatedDemand.Rice.orderCount,
        allocations: riceAlloc,
        matched: riceDemand <= riceSupply && riceDemand > 0,
        status: riceDemand === 0 ? 'No Demand' : riceDemand <= riceSupply ? '✅ Matched (surplus)' : '⚠️ Shortage',
        fillPct: riceSupply > 0 ? Math.min(100, Math.round((riceDemand / riceSupply) * 100)) : 0,
        color: 'amber',
      },
      {
        product: 'Onion',
        emoji: '🧅',
        demand: onionDemand,
        supply: onionSupply,
        orders: aggregatedDemand.Onion.orderCount,
        allocations: onionAlloc,
        matched: onionDemand <= onionSupply && onionDemand > 0,
        status: onionDemand === 0 ? 'No Demand' : onionDemand <= onionSupply ? '✅ Matched' : '⚠️ Shortage',
        fillPct: onionSupply > 0 ? Math.min(100, Math.round((onionDemand / onionSupply) * 100)) : 0,
        color: 'purple',
      },
      {
        product: 'Chili',
        emoji: '🌶️',
        demand: chiliDemand,
        supply: chiliSupply,
        orders: aggregatedDemand.Chili.orderCount,
        allocations: chiliAlloc,
        matched: chiliDemand <= chiliSupply && chiliDemand > 0,
        status: chiliDemand === 0 ? 'No Demand' : chiliDemand <= chiliSupply ? '✅ Matched' : '⚠️ Shortage',
        fillPct: chiliSupply > 0 ? Math.min(100, Math.round((chiliDemand / chiliSupply) * 100)) : 0,
        color: 'rose',
      },
    ];

    const totalDemand = items.reduce((s, i) => s + i.demand, 0);
    const matchedDemand = items.reduce((s, i) => s + Math.min(i.demand, i.supply), 0);
    const overallMatchRate = totalDemand > 0 ? Math.round((matchedDemand / totalDemand) * 100) : 100;

    return {
      items,
      totalDemand,
      matchedDemand,
      overallMatchRate,
    };
  }, [aggregatedDemand]);

  // Chart data for Demand vs Supply
  const chartData = useMemo(() => {
    return matchingData.items.map((item) => ({
      crop: item.product,
      Demand: item.demand,
      Supply: item.supply,
    }));
  }, [matchingData]);

  // Filtered orders list by tab
  const filteredOrders = useMemo(() => {
    if (activeTab === 'consumer') return orders.filter((o) => o.type === 'consumer');
    if (activeTab === 'bulk') return orders.filter((o) => o.type === 'bulk');
    return orders;
  }, [orders, activeTab]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER SECTION */}
        <header className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-2xl" aria-hidden="true">
                🔄
              </span>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Demand &amp; Supply Aggregation Engine
                </h1>
                <p className="text-slate-500 text-sm sm:text-base mt-0.5">
                  See how individual orders combine into optimized demand in real-time
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Bhimavaram Cluster (West Godavari, AP)
            </span>
            <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 border border-amber-300">
              ⚡ Smart Aggregator v2.4
            </span>
          </div>
        </header>

        {/* DEMO MODE BANNER */}
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-4 rounded-xl shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <span className="text-2xl p-2 bg-white/15 rounded-lg backdrop-blur-sm" aria-hidden="true">🎮</span>
            <div>
              <p className="font-bold text-base sm:text-lg tracking-wide">
                Interactive Demo: Toggle orders to see real-time aggregation
              </p>
              <p className="text-emerald-100 text-xs sm:text-sm">
                Uncheck any household or institutional order below. Watch the totals, farmer allocation, and savings adapt dynamically!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => handleToggleAll(true)}
              type="button"
              className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-medium backdrop-blur-sm transition-colors"
              aria-label="Select all orders"
            >
              Select All
            </button>
            <button
              onClick={() => handleToggleAll(false)}
              type="button"
              className="px-3 py-1.5 bg-white/20 hover:bg-white/30 text-white rounded-lg text-xs font-medium backdrop-blur-sm transition-colors"
              aria-label="Deselect all orders"
            >
              Deselect All
            </button>
            <button
              onClick={() => setOrders(INITIAL_ORDERS)}
              type="button"
              className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-900 rounded-lg text-xs font-bold transition-colors shadow-sm"
              aria-label="Reset demo dataset"
            >
              Reset Demo
            </button>
          </div>
        </div>

        {/* MAIN 3-COLUMN ENGINE WORKFLOW */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: DEMAND SIDE (4 COLS) */}
          <section className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>📦</span> Consumer Orders &amp; Bulk Demands
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {activeStats.totalActiveOrders} of {orders.length} orders active ({activeStats.totalWeightKg} kg total)
                  </p>
                </div>
              </div>

              {/* Tab Filters */}
              <div className="flex gap-1.5 mt-3 p-1 bg-slate-100 rounded-lg text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('all')}
                  className={`flex-1 py-1.5 rounded-md font-medium transition-all ${
                    activeTab === 'all'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({orders.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('consumer')}
                  className={`flex-1 py-1.5 rounded-md font-medium transition-all ${
                    activeTab === 'consumer'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Households (3)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('bulk')}
                  className={`flex-1 py-1.5 rounded-md font-medium transition-all ${
                    activeTab === 'bulk'
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Institutions (3)
                </button>
              </div>

              {/* Order Cards List */}
              <div className="space-y-3 mt-4">
                {filteredOrders.map((order) => {
                  const isChecked = order.enabled;
                  return (
                    <article
                      key={order.id}
                      className={`p-3.5 rounded-xl border transition-all duration-200 ${
                        isChecked
                          ? 'bg-white border-slate-300/80 shadow-sm hover:border-emerald-500'
                          : 'bg-slate-50 border-dashed border-slate-200 opacity-60'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2.5 flex-1 min-w-0">
                          <span className="text-xl p-1 bg-slate-100 rounded-lg shrink-0" aria-hidden="true">
                            {order.icon}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="text-sm font-bold text-slate-900 truncate">
                                {order.buyer}
                              </h3>
                              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${order.badgeColor}`}>
                                {order.type === 'consumer' ? 'Household' : 'Bulk Demand'}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                              📍 {order.location}
                            </p>
                          </div>
                        </div>

                        {/* Toggle switch */}
                        <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleOrder(order.id)}
                            className="sr-only peer"
                            aria-label={`Include ${order.buyer}'s order in aggregation`}
                          />
                          <div className="w-10 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                      </div>

                      {/* Items Badges */}
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap gap-1.5">
                        {order.items.map((item, idx) => (
                          <span
                            key={idx}
                            className={`text-xs px-2.5 py-1 rounded-md font-medium ${
                              isChecked
                                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                : 'bg-slate-200 text-slate-500'
                            }`}
                          >
                            <strong>{item.qty} kg</strong> {item.product}
                          </span>
                        ))}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* CENTER COLUMN: AGGREGATION ENGINE (4 COLS) */}
          <section className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-md border-2 border-emerald-500/80 relative">
              {/* Highlight Pulse Tag */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-300 rounded-full animate-ping" />
                AI AGGREGATION ENGINE
              </div>

              <div className="pt-2">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>⚡</span> Total Aggregated Demand
                  </h2>
                  <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded-md font-semibold">
                    Real-time
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Demand signals pooled from active orders to negotiate single procurement lots.
                </p>
              </div>

              {/* Aggregated Totals Table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100/90 text-slate-600 font-semibold border-b border-slate-200">
                      <th className="py-2.5 px-3">Product</th>
                      <th className="py-2.5 px-3 text-right">Total Req (kg)</th>
                      <th className="py-2.5 px-3 text-right"># Orders</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80 bg-white">
                    {matchingData.items.map((item) => (
                      <tr
                        key={item.product}
                        className={`transition-colors ${
                          item.demand > 0 ? 'hover:bg-emerald-50/50' : 'bg-slate-50/60 text-slate-400'
                        }`}
                      >
                        <td className="py-2.5 px-3 font-medium flex items-center gap-2">
                          <span className="text-base" aria-hidden="true">{item.emoji}</span>
                          <span className="font-semibold text-slate-800">{item.product}</span>
                        </td>
                        <td className="py-2.5 px-3 text-right font-bold text-slate-900">
                          {item.demand} kg
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px]">
                            {item.orders} {item.orders === 1 ? 'order' : 'orders'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Demand Level Progress Bars */}
              <div className="mt-5 space-y-3.5">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Demand Volume Gauges
                </h3>
                {matchingData.items.map((item) => {
                  const maxBenchmark = item.product === 'Tomato' ? 160 : item.product === 'Rice' ? 200 : 60;
                  const pct = Math.min(100, Math.round((item.demand / maxBenchmark) * 100));
                  return (
                    <div key={item.product} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="flex items-center gap-1 text-slate-700">
                          {item.emoji} {item.product}
                        </span>
                        <span className="text-slate-900 font-bold">
                          {item.demand} kg / <span className="text-slate-400 font-normal">{maxBenchmark} kg cap</span>
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                        <div
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-500 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Aggregation Engine Arrow / Flow Indicator */}
              <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col items-center justify-center text-center">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-200 animate-pulse">
                  <span>Demand Pooled</span>
                  <span className="text-base font-extrabold text-emerald-600">➔</span>
                  <span>Direct Farm Matching</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Consolidated orders eliminate 4 intermediate commission agents.
                </p>
              </div>
            </div>
          </section>

          {/* RIGHT COLUMN: SUPPLY SIDE (4 COLS) */}
          <section className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>🌾</span> Available Farmer Supply
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verified registered farms within Godavari Delta corridor
                  </p>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200">
                  6 Farmers Active
                </span>
              </div>

              {/* Farmer Supply Cards */}
              <div className="space-y-3 mt-4">
                {FARMER_SUPPLIERS.map((farmer) => (
                  <article
                    key={farmer.id}
                    className="p-3 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <span className="text-2xl p-1.5 bg-slate-50 rounded-lg shrink-0" aria-hidden="true">
                          {farmer.avatar}
                        </span>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold text-slate-900">
                              {farmer.name}
                            </h3>
                            <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded font-semibold border border-emerald-200">
                              ★ {farmer.rating}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500">
                            📍 {farmer.village} <span className="text-slate-400">({farmer.distance})</span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-sm font-extrabold text-emerald-700">
                          ₹{farmer.pricePerKg}
                        </span>
                        <span className="text-[10px] text-slate-500 block">/kg</span>
                      </div>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        {farmer.product}: <strong className="text-slate-900">{farmer.capacityKg} kg</strong>
                      </span>
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full font-medium">
                        {farmer.badge}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* BOTTOM SECTION: MATCH SUMMARY */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span>🎯</span> Intelligent Procurement &amp; Match Summary
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Real-time algorithm routes pooled buyer demand to optimal farmers based on price &amp; proximity
              </p>
            </div>

            {/* Overall Match KPI */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-5 py-3 rounded-2xl shadow-sm text-center sm:text-right shrink-0">
              <span className="text-xs uppercase tracking-wider font-semibold block text-emerald-100">
                Overall Demand Match Rate
              </span>
              <span className="text-3xl font-black tracking-tight">
                {matchingData.overallMatchRate}%
              </span>
              <span className="text-xs block text-emerald-100">
                ({matchingData.matchedDemand} kg of {matchingData.totalDemand} kg fulfilled)
              </span>
            </div>
          </div>

          {/* Match Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {matchingData.items.map((item) => (
              <div
                key={item.product}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <span className="text-xl" aria-hidden="true">{item.emoji}</span> {item.product}
                  </span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      item.matched
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : item.demand === 0
                        ? 'bg-slate-100 text-slate-600 border border-slate-300'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="text-xs space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Demand: <strong className="text-slate-900">{item.demand} kg</strong></span>
                    <span>Supply: <strong className="text-slate-900">{item.supply} kg</strong></span>
                  </div>
                  {/* Progress Bar */}
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.demand > item.supply ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${item.fillPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400 text-right">
                    {item.fillPct}% of available capacity
                  </div>
                </div>

                {/* Farmers fulfilling breakdown */}
                <div className="pt-2 border-t border-slate-200/80">
                  <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block mb-1">
                    Procurement Source:
                  </span>
                  {item.allocations.length > 0 ? (
                    <div className="space-y-1">
                      {item.allocations.map((alloc, idx) => (
                        <div
                          key={idx}
                          className="text-[11px] bg-white p-1.5 rounded border border-slate-200 flex items-center justify-between"
                        >
                          <span className="truncate max-w-[140px] text-slate-700">
                            {alloc.farmer}
                          </span>
                          <span className="font-semibold text-emerald-800">
                            {alloc.qty} kg @ ₹{alloc.rate}
                          </span>
                        </div>
                      ))}
                      {item.product === 'Tomato' && item.demand === 140 && (
                        <p className="text-[10px] text-emerald-700 font-semibold mt-1">
                          ⚡ Optimal 3-farm pooling: Ravi (50kg) + Lakshmi (80kg) + Gopi (10kg) = 140kg
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400 italic">No demand requested</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* RECHARTS VISUALIZATION: DEMAND VS SUPPLY */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span>📊</span> Live Capacity Comparison (Demand vs Available Supply in kg)
            </h3>
            <div className="h-64 w-full bg-slate-50 rounded-xl p-3 border border-slate-200">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="crop" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} unit=" kg" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px',
                    }}
                    formatter={(value, name) => [`${value} kg`, name]}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar dataKey="Demand" fill="#059669" radius={[4, 4, 0, 0]} name="Aggregated Demand (kg)" />
                  <Bar dataKey="Supply" fill="#d97706" radius={[4, 4, 0, 0]} name="Farmer Capacity (kg)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* FAIR PRICE TRANSPARENCY CALCULATION */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <span>⚖️</span> Fair Price Transparency Engine
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Zero middlemen commissions. Full cost breakdown shows how farmers earn more while consumers save 23-25%.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRICE_BENCHMARKS.map((item) => (
              <div
                key={item.product}
                className="p-4 rounded-xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/50 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="font-bold text-slate-900 flex items-center gap-1.5 text-base">
                      <span>{item.emoji}</span> {item.product}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                      {item.savingsPercent}% Cheaper
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-600">
                      <span>Farmer Gate Price:</span>
                      <strong className="text-slate-800">₹{item.farmerPrice}/kg</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Pooled Transit (Direct):</span>
                      <strong className="text-slate-800">₹{item.transport}/kg</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Grading &amp; Packaging:</span>
                      <strong className="text-slate-800">₹{item.packaging}/kg</strong>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>FarmDirect Fee:</span>
                      <strong className="text-slate-800">₹{item.platformFee}/kg</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-semibold text-emerald-800">
                      FarmDirect Price:
                    </span>
                    <span className="text-lg font-extrabold text-emerald-700">
                      ₹{item.farmDirectPrice}/kg
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900">
                    Traditional Mandi: <del className="text-amber-700">₹{item.marketPrice}/kg</del> vs FarmDirect: <strong className="text-emerald-700">₹{item.farmDirectPrice}/kg</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* KEY INSIGHT CALLOUT BANNER */}
        <section className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white rounded-2xl p-6 shadow-md border border-slate-700/50">
          <div className="flex items-start gap-4">
            <span className="text-3xl p-2.5 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30 shrink-0" aria-hidden="true">
              💡
            </span>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-white tracking-wide">
                Key Economic &amp; Logistical Insight
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                By aggregating <strong className="text-emerald-300">{activeStats.activeConsumer} consumer orders</strong> and{' '}
                <strong className="text-emerald-300">{activeStats.activeBulk} bulk demands</strong>, we optimize procurement from{' '}
                <strong className="text-amber-300">6 nearby Godavari farmers</strong>, reducing logistics cost by{' '}
                <strong className="text-emerald-400 underline decoration-emerald-500 underline-offset-4">35%</strong>.
              </p>
              <p className="text-xs text-slate-400 pt-1">
                Proximity-based batching prevents post-harvest shrinkage, cuts diesel consumption, and ensures same-day harvest delivery in Bhimavaram.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
