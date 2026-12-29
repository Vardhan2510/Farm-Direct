import React, { useState, useEffect } from 'react';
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
import { getDeliveryAggregation } from '../../services/api';

// Farmer Pickup Points (Left Column of Flow)
const FARMER_PICKUPS = [
  {
    id: 'pk-1',
    farmer: 'Ravi Kumar',
    village: 'Bhimavaram',
    distanceFromHub: '3.5 km',
    ordersCount: 3,
    loadKg: 55,
    produce: 'Tomato (50 kg), Chili (5 kg)',
    vehicleAssigned: 'Mini EV Van #1',
    status: 'Collected',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'pk-2',
    farmer: 'Lakshmi Devi',
    village: 'Tanuku',
    distanceFromHub: '24 km',
    ordersCount: 2,
    loadKg: 80,
    produce: 'Tomato (80 kg)',
    vehicleAssigned: 'Godavari Feeder Truck',
    status: 'In Transit to Hub',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-300',
  },
  {
    id: 'pk-3',
    farmer: 'Suresh Verma',
    village: 'Palakollu',
    distanceFromHub: '18 km',
    ordersCount: 1,
    loadKg: 55,
    produce: 'Rice BPT 5204 (55 kg)',
    vehicleAssigned: 'Cargo Auto #4',
    status: 'Collected',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  {
    id: 'pk-4',
    farmer: 'Venkata Rao',
    village: 'Narsapur',
    distanceFromHub: '22 km',
    ordersCount: 1,
    loadKg: 33,
    produce: 'Onion (33 kg)',
    vehicleAssigned: 'Cargo Auto #2',
    status: 'Collected',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
];

// Consumer Cluster Delivery Nodes (Right Column of Flow)
const CONSUMER_CLUSTERS = [
  {
    id: 'cl-1',
    name: 'Cluster 1: Bhimavaram Town',
    recipients: '3 households',
    location: 'J.P. Road & Mavullamma Area',
    loadKg: 15,
    ordersCount: 3,
    timeWindow: '08:00 AM - 09:30 AM',
    routeId: 'R1',
    icon: '🏘️',
  },
  {
    id: 'cl-2',
    name: 'Cluster 2: West Bhimavaram',
    recipients: '2 households',
    location: 'Chinna Amiram & College Road',
    loadKg: 10,
    ordersCount: 2,
    timeWindow: '09:30 AM - 10:45 AM',
    routeId: 'R2',
    icon: '🏡',
  },
  {
    id: 'cl-3',
    name: 'Cluster 3: Institutions',
    recipients: 'FreshMart + SRKR Hostel',
    location: 'Commercial Yard & Campus Mess',
    loadKg: 150,
    ordersCount: 2,
    timeWindow: '07:30 AM - 08:30 AM',
    routeId: 'R3',
    icon: '🏢',
  },
];

// Delivery Route Details (Bottom Section)
const OPTIMIZED_ROUTES = [
  {
    id: 'route-1',
    routeCode: 'Route 1',
    title: 'Bhimavaram Local',
    type: 'Last-Mile Micro Cluster',
    pickup: 'Ravi Kumar farm (Bhimavaram)',
    drop: '3 households in Bhimavaram town',
    distance: 8,
    load: 15,
    time: '30 min',
    vehicle: 'Electric 2-Wheeler with Insulated Pannier',
    driver: 'Kishore (FarmDirect Courier #12)',
    eta: '08:45 AM',
    color: 'emerald',
    stops: ['Ravi Kumar Farm', 'J.P. Road Stop #1', 'Bazaar St Stop #2', 'Housing Board Stop #3'],
  },
  {
    id: 'route-2',
    routeCode: 'Route 2',
    title: 'West Cluster',
    type: 'Suburban Dispatch',
    pickup: 'Collection Hub',
    drop: '2 households west of town',
    distance: 12,
    load: 10,
    time: '45 min',
    vehicle: 'Electric Cargo Trike (Mahindra Zor)',
    driver: 'Prasad (FarmDirect Courier #07)',
    eta: '09:45 AM',
    color: 'blue',
    stops: ['Central Hub', 'Ring Road Junction', 'Chinna Amiram St #1', 'Lakeview Villa #2'],
  },
  {
    id: 'route-3',
    routeCode: 'Route 3',
    title: 'Institution Express',
    type: 'Heavy Cargo Freight',
    pickup: 'Collection Hub',
    drop: 'FreshMart + SRKR Hostel',
    distance: 8,
    load: 150,
    time: '40 min',
    vehicle: 'Tata Ace EV Mini Truck (1 Ton Cap)',
    driver: 'Ramesh (Fleet Logistics Captain)',
    eta: '08:15 AM',
    color: 'purple',
    stops: ['Central Hub', 'FreshMart Depot Bay #3', 'SRKR Engineering Kitchen Gate'],
  },
];

// Comparison chart data (Traditional vs Aggregated)
const COMPARISON_CHART_DATA = [
  { metric: 'Total Cost (₹)', without: 840, with: 245 },
  { metric: 'Distance (km)', without: 84, with: 28 },
  { metric: 'Transit Time (min)', without: 360, with: 120 },
  { metric: 'Carbon (kg CO₂)', without: 19.2, with: 6.7 },
];

export default function DeliveryAggregation() {
  const [selectedRoute, setSelectedRoute] = useState(OPTIMIZED_ROUTES[0]);
  const [apiData, setApiData] = useState(null);
  const [simulatedHubProgress, setSimulatedHubProgress] = useState(94);
  const [isSimulating, setIsSimulating] = useState(false);

  // Sync with API service
  useEffect(() => {
    let isMounted = true;
    getDeliveryAggregation()
      .then((res) => {
        if (isMounted && res.success) {
          setApiData(res.data);
        }
      })
      .catch((err) => {
        console.warn('Backend delivery service sync skipped, using reactive demo model:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Quick dispatch simulation ticker
  const handleRunSimulation = () => {
    setIsSimulating(true);
    setSimulatedHubProgress(60);
    const interval = setInterval(() => {
      setSimulatedHubProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSimulating(false);
          return 100;
        }
        return prev + 10;
      });
    }, 250);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 text-slate-800 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* HEADER */}
        <header className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-200 text-2xl" aria-hidden="true">
              🚚
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Smart Delivery Aggregation
              </h1>
              <p className="text-slate-500 text-sm sm:text-base mt-0.5">
                Optimized routes reduce cost and time through intelligent hub consolidation
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Live Hub Dispatch Engine
            </span>
            <button
              onClick={handleRunSimulation}
              disabled={isSimulating}
              type="button"
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
              aria-label="Re-run route dispatch simulation"
            >
              <span>{isSimulating ? '🔄 Optimizing...' : '⚡ Re-run Route Engine'}</span>
            </button>
          </div>
        </header>

        {/* DEMO CALLOUT BANNER */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white p-4 rounded-xl shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 border border-slate-700">
          <div className="flex items-center gap-3">
            <span className="text-xl p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg" aria-hidden="true">📍</span>
            <div className="text-xs sm:text-sm">
              <strong className="text-white">Active Corridor:</strong> Bhimavaram - Palakollu - Tanuku - Narsapur Quadrangle.
              Consolidating 7 distinct supplier &amp; buyer dispatches into 3 zero-emission delivery loops.
            </div>
          </div>
          <span className="text-[11px] px-2.5 py-1 bg-white/10 text-emerald-300 rounded-md font-semibold border border-white/10 shrink-0">
            SIH Demo Mode
          </span>
        </div>

        {/* TOP: ROUTE VISUALIZATION (FLOW DIAGRAM) */}
        {/* [Farmers] --> [Collection Hub] --> [Consumer Clusters] */}
        <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span>🔄</span> Multi-Tier Logistics Consolidation Flow
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                End-to-end routing flow: 4 farm collection pick-ups ➔ Bhimavaram Hub ➔ 3 clustered destination corridors
              </p>
            </div>
            <div className="text-xs text-slate-400 hidden sm:block">
              Left-to-Right Flow Diagram
            </div>
          </div>

          {/* Flow Container: 3 Columns with arrows between */}
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-center">
            {/* LEFT: FARMER PICKUP POINTS (3 COLS) */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>👨‍🌾</span> Farmer Pickup Points (4)
                </span>
                <span className="text-[11px] text-slate-400">Total: 223 kg</span>
              </div>

              {FARMER_PICKUPS.map((farmer) => (
                <div
                  key={farmer.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all text-xs space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{farmer.farmer}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                      {farmer.village}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span>{farmer.ordersCount} {farmer.ordersCount === 1 ? 'order' : 'orders'}</span>
                    <span className="font-bold text-emerald-700 text-xs">{farmer.loadKg} kg</span>
                  </div>

                  <div className="text-[11px] text-slate-500 truncate pt-1 border-t border-slate-200/60">
                    📦 {farmer.produce}
                  </div>
                </div>
              ))}
            </div>

            {/* ARROW 1: CONNECTS FARMERS TO COLLECTION HUB (1 COL) */}
            <div className="lg:col-span-1 flex flex-col items-center justify-center py-2 lg:py-0">
              <div className="hidden lg:flex flex-col items-center gap-1">
                <div className="w-0.5 h-12 bg-emerald-400 border-dashed" />
                <div className="p-2 rounded-full bg-emerald-100 text-emerald-700 shadow-sm border border-emerald-300 animate-bounce">
                  <svg className="w-5 h-5 transform rotate-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight">Hub Inbound</span>
                <div className="w-0.5 h-12 bg-emerald-400 border-dashed" />
              </div>
              <div className="lg:hidden flex items-center justify-center gap-2 text-emerald-600 font-bold text-xs py-1">
                <span>↓ Inbound consolidation to Central Hub ↓</span>
              </div>
            </div>

            {/* CENTER: COLLECTION HUB (3 COLS) */}
            <div className="lg:col-span-3">
              <div className="bg-gradient-to-b from-white to-emerald-50/50 rounded-2xl p-5 border-2 border-emerald-500 shadow-lg relative space-y-4">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  CENTRAL CONSOLIDATION HUB
                </div>

                <div className="text-center pt-2">
                  <span className="text-3xl" aria-hidden="true">🏬</span>
                  <h3 className="text-lg font-black text-slate-900 mt-1">
                    Bhimavaram Collection Hub
                  </h3>
                  <p className="text-xs text-slate-500">
                    West Godavari Agricultural Logistics Terminal
                  </p>
                </div>

                {/* Hub Metrics */}
                <div className="space-y-2.5 pt-1">
                  <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Total Received Produce:</span>
                    <span className="text-sm font-black text-emerald-700">223 kg</span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Quality Inspection:</span>
                    <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300">
                      ✅ Grade A Passed
                    </span>
                  </div>

                  <div className="bg-white p-2.5 rounded-xl border border-slate-200/80 flex items-center justify-between">
                    <span className="text-xs text-slate-600 font-medium">Route Batching:</span>
                    <span className="text-xs font-bold text-slate-900">
                      7 Orders ➔ 3 Delivery Routes
                    </span>
                  </div>
                </div>

                {/* Simulated Sorting Progress */}
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-slate-600 font-medium">Cross-Docking &amp; Sorting:</span>
                    <span className="font-bold text-emerald-700">{simulatedHubProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${simulatedHubProgress}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-slate-400 text-center">
                    Vehicle departure window: within 20 mins
                  </div>
                </div>
              </div>
            </div>

            {/* ARROW 2: CONNECTS COLLECTION HUB TO CONSUMER CLUSTERS (1 COL) */}
            <div className="lg:col-span-1 flex flex-col items-center justify-center py-2 lg:py-0">
              <div className="hidden lg:flex flex-col items-center gap-1">
                <div className="w-0.5 h-12 bg-emerald-400 border-dashed" />
                <div className="p-2 rounded-full bg-emerald-100 text-emerald-700 shadow-sm border border-emerald-300 animate-bounce">
                  <svg className="w-5 h-5 transform rotate-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-tight">Last Mile</span>
                <div className="w-0.5 h-12 bg-emerald-400 border-dashed" />
              </div>
              <div className="lg:hidden flex items-center justify-center gap-2 text-emerald-600 font-bold text-xs py-1">
                <span>↓ Dispatch to Consumer &amp; Institutional Clusters ↓</span>
              </div>
            </div>

            {/* RIGHT: CONSUMER CLUSTERS (3 COLS) */}
            <div className="lg:col-span-3 space-y-3">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                  <span>🎯</span> Consumer Clusters (3)
                </span>
                <span className="text-[11px] text-slate-400">Total: 175 kg delivered</span>
              </div>

              {CONSUMER_CLUSTERS.map((cluster) => (
                <div
                  key={cluster.id}
                  className="p-3 bg-slate-50 rounded-xl border border-slate-200 hover:border-slate-300 transition-all text-xs space-y-1.5 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm flex items-center gap-1">
                      <span>{cluster.icon}</span> {cluster.name}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {cluster.routeId}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-600">
                    <span className="truncate max-w-[170px]">👥 {cluster.recipients}</span>
                    <span className="font-bold text-slate-900">{cluster.loadKg} kg</span>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-200/60">
                    <span className="truncate max-w-[150px]">📍 {cluster.location}</span>
                    <span className="font-medium text-emerald-700">{cluster.timeWindow}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* MIDDLE: COST & EFFICIENCY COMPARISON CARDS (SIDE BY SIDE) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span>⚡</span> Logistics Impact Analysis: Fragmented vs Aggregated
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Direct benchmark comparing 7 individual farm trips against FarmDirect pooled corridor routing
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* CARD 1: WITHOUT AGGREGATION (RED / GRAY CARD) */}
            <article className="bg-white rounded-2xl p-6 border-2 border-rose-200 shadow-sm relative overflow-hidden flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-rose-100">
                  <div>
                    <span className="text-xs font-bold text-rose-700 uppercase tracking-wider block">
                      Legacy System
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">
                      Without Aggregation (Traditional)
                    </h3>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 border border-rose-200">
                    ❌ Fragmented &amp; High Waste
                  </span>
                </div>

                <ul className="space-y-3 text-sm">
                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/60 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>🚐</span> Individual deliveries:
                    </span>
                    <strong className="text-slate-900 font-bold">7 separate trips</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/60 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>📏</span> Total distance:
                    </span>
                    <strong className="text-rose-700 font-bold">84 km</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/60 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>🏷️</span> Delivery cost per order:
                    </span>
                    <strong className="text-slate-900 font-bold">₹120</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/60 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>💰</span> Total delivery cost:
                    </span>
                    <strong className="text-rose-700 text-base font-extrabold">₹840</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-rose-50/60 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>⏱️</span> Transit &amp; waiting time:
                    </span>
                    <strong className="text-slate-900 font-bold">6+ hours</strong>
                  </li>
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-rose-100 text-xs text-rose-800/80 italic">
                ⚠️ Causes vehicular congestion, high deadhead miles, and excessive fuel burn.
              </div>
            </article>

            {/* CARD 2: WITH AGGREGATION (GREEN CARD, HIGHLIGHTED) */}
            <article className="bg-gradient-to-b from-white to-emerald-50/60 rounded-2xl p-6 border-2 border-emerald-500 shadow-md relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[11px] font-bold px-3 py-1 rounded-bl-xl shadow-sm">
                RECOMMENDED
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-emerald-100">
                  <div>
                    <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
                      FarmDirect Engine
                    </span>
                    <h3 className="text-lg font-bold text-slate-900">
                      With Aggregation (Optimized)
                    </h3>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    ✅ Consolidated Corridor
                  </span>
                </div>

                <ul className="space-y-3 text-sm">
                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-100/50 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>⚡</span> Optimized routes:
                    </span>
                    <strong className="text-emerald-900 font-bold">3 trips</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-100/50 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>📏</span> Total distance:
                    </span>
                    <strong className="text-emerald-700 font-bold">28 km (66% less)</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-100/50 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>🏷️</span> Delivery cost per order:
                    </span>
                    <strong className="text-emerald-800 font-bold">₹35 (71% lower)</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-100/50 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>💰</span> Total delivery cost:
                    </span>
                    <strong className="text-emerald-700 text-base font-extrabold">₹245</strong>
                  </li>

                  <li className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-100/50 text-slate-700">
                    <span className="flex items-center gap-2">
                      <span>⏱️</span> Transit &amp; waiting time:
                    </span>
                    <strong className="text-emerald-900 font-bold">2 hours</strong>
                  </li>
                </ul>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-100 text-xs text-emerald-900 font-medium">
                🌿 Clustered batch dispatch saves 4 hours of courier transit and ₹595 in net delivery costs.
              </div>
            </article>
          </div>

          {/* SAVINGS HIGHLIGHT BANNER */}
          <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl p-5 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 text-center sm:text-left">
              <span className="text-3xl p-2 bg-white/20 rounded-xl backdrop-blur-sm" aria-hidden="true">
                🎉
              </span>
              <div>
                <h3 className="text-lg sm:text-xl font-black tracking-tight">
                  71% delivery cost reduction | ₹595 saved | 56 km less travel
                </h3>
                <p className="text-emerald-100 text-xs sm:text-sm mt-0.5">
                  Direct logistics pooling distributes fixed trip overhead across multiple nearby drop-offs.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="bg-white text-emerald-900 px-4 py-2 rounded-xl text-center shadow-xs">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Total Saved</span>
                <span className="text-xl font-black text-emerald-700">₹595</span>
              </div>
            </div>
          </div>

          {/* RECHARTS COMPARISON CHART */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
              <span>📊</span> Visual Metric Comparison: Traditional vs FarmDirect Aggregated
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={COMPARISON_CHART_DATA}
                  margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="metric" stroke="#64748b" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#64748b" tick={{ fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                  <Bar dataKey="without" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Without Aggregation (Traditional)" />
                  <Bar dataKey="with" fill="#10b981" radius={[4, 4, 0, 0]} name="With FarmDirect Aggregation" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* BOTTOM: ROUTE DETAILS */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <span>🗺️</span> Consolidated Route Schedules (Bhimavaram Cluster)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Click any route card to inspect vehicle telemetry and sequence of waypoint deliveries
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {OPTIMIZED_ROUTES.map((route) => {
              const isSelected = selectedRoute.id === route.id;
              return (
                <article
                  key={route.id}
                  onClick={() => setSelectedRoute(route)}
                  className={`p-5 rounded-2xl border-2 transition-all cursor-pointer bg-white flex flex-col justify-between ${
                    isSelected
                      ? 'border-emerald-500 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                          {route.routeCode}
                        </span>
                        <h3 className="text-base font-bold text-slate-900">
                          {route.title}
                        </h3>
                      </div>
                      <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-full">
                        {route.time}
                      </span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px] font-bold uppercase">Pickup Point:</span>
                        <span className="font-semibold text-slate-800">{route.pickup}</span>
                      </div>

                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100">
                        <span className="text-slate-500 block text-[10px] font-bold uppercase">Drop Locations:</span>
                        <span className="font-semibold text-slate-800">{route.drop}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <div className="bg-emerald-50 p-2 rounded-lg border border-emerald-100 text-center">
                          <span className="text-[10px] text-emerald-800 block">Distance</span>
                          <span className="text-sm font-extrabold text-emerald-900">{route.distance} km</span>
                        </div>
                        <div className="bg-amber-50 p-2 rounded-lg border border-amber-100 text-center">
                          <span className="text-[10px] text-amber-800 block">Payload Load</span>
                          <span className="text-sm font-extrabold text-amber-900">{route.load} kg</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="truncate max-w-[170px]">🚐 {route.vehicle}</span>
                    <span className="font-bold text-emerald-700">ETA: {route.eta}</span>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Selected Route Waypoint Inspector */}
          {selectedRoute && (
            <div className="bg-slate-900 text-white rounded-2xl p-5 border border-slate-800 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-lg">🛰️</span>
                  <div>
                    <h4 className="text-sm font-bold text-white">
                      Live Waypoint Sequence: {selectedRoute.routeCode} ({selectedRoute.title})
                    </h4>
                    <p className="text-xs text-slate-400">
                      Assigned to {selectedRoute.driver} • {selectedRoute.vehicle}
                    </p>
                  </div>
                </div>
                <div className="text-xs text-emerald-400 font-semibold flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                  GPS Tracking Active
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-4">
                {selectedRoute.stops.map((stop, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-800/80 border border-slate-700 text-xs flex items-center gap-2.5"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <span className="font-medium text-slate-200 truncate">{stop}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ENVIRONMENTAL IMPACT CARD */}
        <section className="bg-gradient-to-br from-emerald-900 via-slate-900 to-teal-950 text-white rounded-2xl p-6 shadow-md border border-emerald-800/40">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <span className="text-4xl p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30 shrink-0" aria-hidden="true">
                🌱
              </span>
              <div className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Sustainability Benchmark
                </span>
                <h3 className="text-xl font-bold text-white">
                  Environmental Impact Reduction
                </h3>
                <p className="text-emerald-100/90 text-sm max-w-xl">
                  Grouped delivery reduces environmental impact by <strong>65%</strong> compared to fragmented individual shipments.
                </p>
              </div>
            </div>

            {/* Impact Metric Chips */}
            <div className="grid grid-cols-2 gap-4 w-full md:w-auto shrink-0">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 text-center">
                <span className="text-xs text-emerald-200 uppercase font-semibold block">CO₂ Saved</span>
                <span className="text-2xl font-black text-white">12.5 kg</span>
                <span className="text-[10px] text-emerald-300/80 block mt-0.5">vs individual trips</span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl border border-white/10 text-center">
                <span className="text-xs text-amber-200 uppercase font-semibold block">Fuel Saved</span>
                <span className="text-2xl font-black text-amber-300">8 Liters</span>
                <span className="text-[10px] text-amber-200/80 block mt-0.5">diesel / petrol</span>
              </div>
            </div>
          </div>
        </section>

        {/* BOTTOM NOTE DISCLAIMER */}
        <footer className="text-center py-2">
          <p className="text-xs text-slate-500 font-medium">
            ⚠️ Demo calculations. Actual routes and savings will vary based on real-time conditions.
          </p>
        </footer>
      </div>
    </div>
  );
}
