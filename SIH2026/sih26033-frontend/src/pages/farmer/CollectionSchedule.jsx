import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getDeliveryAggregation } from '../../services/api';
import { formatDate } from '../../utils/helpers';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import {
  TruckIcon,
  CalendarDaysIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  InformationCircleIcon,
} from '@heroicons/react/24/outline';

/**
 * CollectionSchedule Page
 * Dispatches and coordinates aggregated collection routes across West Godavari clusters.
 */
export default function CollectionSchedule() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [corridorsData, setCorridorsData] = useState(null);

  // Mock scheduled farm-gate collections for demonstration
  const todayCollections = [
    {
      id: 'COL-TODAY-01',
      date: 'Today, 03 Sep 2026',
      timeSlot: '07:30 AM - 09:00 AM',
      vehicle: 'Mahindra Zor Grand (EV Van #AP-37-TG-8091)',
      driverName: 'K. Rambabu (Bhimavaram Hub Driver)',
      driverPhone: '+91 98482 11223',
      collectionPoint: 'Bhimavaram Central Agri Hub, Somavaram Junction',
      address: 'Near Old Bus Stand, Somavaram, Bhimavaram - 534202',
      products: [
        { name: 'Fresh Vine Tomatoes', quantity: '50 kg', grade: 'Grade A' },
        { name: 'Sona Masoori Rice', quantity: '100 kg', grade: 'Grade A' },
      ],
      buyer: 'SRKR Campus Mess & Local Baskets',
      status: 'Pickup in Progress',
      estimatedWeight: '150 kg',
      routeProgress: '65%',
    },
  ];

  const upcomingCollections = [
    {
      id: 'COL-UPCOMING-02',
      date: 'Tomorrow, 04 Sep 2026',
      timeSlot: '08:00 AM - 10:00 AM',
      vehicle: 'Piaggio Ape E-City Cargo (EV #AP-39-AC-4410)',
      driverName: 'M. Venkat Rao',
      driverPhone: '+91 94403 99882',
      collectionPoint: 'Bhimavaram South Mandi Collection Point',
      address: 'Palakollu Road Bypass, Bhimavaram',
      products: [
        { name: 'Banginapalli Mangoes', quantity: '120 kg', grade: 'Grade A' },
      ],
      buyer: 'Hotel Grand Riverview',
      status: 'Confirmed',
      estimatedWeight: '120 kg',
    },
    {
      id: 'COL-UPCOMING-03',
      date: 'Friday, 05 Sep 2026',
      timeSlot: '06:30 AM - 08:30 AM',
      vehicle: 'Tata Ace Electric Van #AP-37-TX-9102',
      driverName: 'S. Satyanarayana',
      driverPhone: '+91 98485 55667',
      collectionPoint: 'Bhimavaram Central Agri Hub',
      address: 'Near Old Bus Stand, Somavaram, Bhimavaram - 534202',
      products: [
        { name: 'Guntur Green Chilies', quantity: '30 kg', grade: 'Grade A' },
        { name: 'Tender Sweet Coconuts', quantity: '100 pcs', grade: 'Grade A' },
      ],
      buyer: 'FreshMart Restaurant & Canteen',
      status: 'Placed',
      estimatedWeight: '130 kg',
    },
    {
      id: 'COL-UPCOMING-04',
      date: 'Saturday, 06 Sep 2026',
      timeSlot: '07:00 AM - 09:30 AM',
      vehicle: 'Mahindra Zor Grand Cargo EV #AP-39-TG-8091',
      driverName: 'K. Rambabu',
      driverPhone: '+91 98482 11223',
      collectionPoint: 'Tanuku - Bhimavaram Corridor Stop #3',
      address: 'Undi Canal Road Bridge, Bhimavaram Rural',
      products: [
        { name: 'Fresh Vine Tomatoes', quantity: '200 kg', grade: 'Grade A' },
      ],
      buyer: 'Weekly Consolidated Community Basket',
      status: 'Placed',
      estimatedWeight: '200 kg',
    },
  ];

  const [activeCollections, setActiveCollections] = useState([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const isDemo = user?.email?.includes('ravi');
    const farmerId = user?.farmerId || (isDemo ? 'F001' : user?.id);

    Promise.all([
      getDeliveryAggregation(),
      import('../../services/api').then((mod) => mod.getOrders({ farmerId }))
    ])
      .then(([aggRes, ordersRes]) => {
        if (!isMounted) return;
        if (aggRes.success && aggRes.data) {
          setCorridorsData(aggRes.data);
        }

        const farmerOrders = ordersRes.success && Array.isArray(ordersRes.data) ? ordersRes.data : [];

        if (isDemo) {
          // Demo farmer gets demonstration collections
          setActiveCollections([
            ...todayCollections,
            ...upcomingCollections
          ]);
        } else {
          // Requirement: "After accepting the order only it's collection details should visible in collection section"
          // Filter only orders that farmer has accepted ('Confirmed', 'Farmers Matched', 'In Transit', 'Pickup in Progress')
          const acceptedOrders = farmerOrders.filter((o) =>
            ['confirmed', 'farmers matched', 'in transit', 'out for delivery', 'pickup in progress', 'route optimized'].includes(
              (o.status || '').toLowerCase()
            )
          );

          const dynamicCollections = acceptedOrders.map((ord, idx) => {
            const itemsSummary = Array.isArray(ord.items)
              ? ord.items.map((it) => ({
                  name: it.name || it.productName || 'Fresh Produce',
                  quantity: `${it.qty || it.qtyKg || 1} kg`,
                  grade: 'Grade A'
                }))
              : [{ name: 'Farm Harvest Batch', quantity: 'As ordered', grade: 'Grade A' }];

            const totalKg = Array.isArray(ord.items)
              ? ord.items.reduce((s, it) => s + (Number(it.qty || it.qtyKg) || 0), 0)
              : 50;

            return {
              id: `COL-${String(ord.id).slice(-4).toUpperCase()}`,
              orderId: ord.id,
              date: 'Scheduled Pickup for Accepted Order',
              timeSlot: ord.deliverySlot || 'Morning 07:30 AM - 09:30 AM',
              vehicle: 'Mahindra Zor Grand (EV Van #AP-37-TG-8091)',
              driverName: 'K. Rambabu (Bhimavaram Agri Hub)',
              driverPhone: '+91 98482 11223',
              collectionPoint: ord.collectionPoint || 'Central 1km Neighborhood Collection Point',
              address: ord.buyerAddress || 'Center of 1km Locality - Community Pickup Point',
              products: itemsSummary,
              buyer: ord.buyerName || 'Local Consumer Cluster',
              status: ord.status === 'Confirmed' ? 'Ready for Pickup' : ord.status,
              estimatedWeight: `${totalKg || 50} kg`,
              isAccepted: true
            };
          });

          setActiveCollections(dynamicCollections);
        }
      })
      .catch((err) => {
        console.error('Failed to load dispatch data:', err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2">
            <span>Collection Schedule</span>
            <span className="text-2xl">🚚</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Electric vehicle dispatch timetable for farm-gate crate pickups in West Godavari
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold self-start sm:self-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <span>Electric Van Fleet Active (Bhimavaram Hub)</span>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" text="Loading route schedule..." />
        </div>
      ) : (
        <div className="space-y-6">
          {/* If No Accepted Orders for new farmer, show empty state */}
          {activeCollections.length === 0 ? (
            <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-3">
              <div className="w-16 h-16 mx-auto bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-3xl shadow-xs">
                🚚
              </div>
              <h2 className="text-lg font-bold text-slate-800">No Scheduled Collections Yet</h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                Collection details appear here <strong>only after you accept incoming customer orders</strong>. Once you accept an order under <strong>My Orders</strong>, the EV collection van and pickup time will be automatically scheduled here.
              </p>
              <div className="pt-2">
                <a
                  href="/farmer/orders"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm transition-colors"
                >
                  <span>Go to My Orders to Accept</span>
                  <span>📦</span>
                </a>
              </div>
            </div>
          ) : (
            <>
              {/* Highlighted Primary Collection Card */}
              {activeCollections.slice(0, 1).map((col) => (
                <div
                  key={col.id}
                  className="bg-gradient-to-br from-emerald-50 via-farm-50 to-white border-2 border-emerald-400 rounded-3xl p-5 sm:p-7 shadow-md relative overflow-hidden"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-emerald-200/80">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="bg-emerald-600 text-white font-extrabold text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse">
                          ⚡ Scheduled Collection (Accepted Order)
                        </span>
                        <span className="text-xs font-bold text-emerald-900">
                          #{col.id}
                        </span>
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                        {col.timeSlot}
                      </h2>
                      <p className="text-xs sm:text-sm text-emerald-800 font-semibold flex items-center gap-1.5 mt-0.5">
                        <CalendarDaysIcon className="w-4 h-4" />
                        <span>{col.date}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge status={col.status} size="md" />
                    </div>
                  </div>

                  {/* Grid: Vehicle, Products, Location */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">
                    {/* Vehicle & Driver */}
                    <div className="bg-white/90 rounded-2xl p-4 border border-emerald-100 shadow-sm">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                        Assigned EV Van & Driver
                      </span>
                      <p className="font-bold text-slate-900 text-sm mt-1 flex items-center gap-1.5">
                        <TruckIcon className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{col.vehicle}</span>
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Driver: <strong>{col.driverName}</strong>
                      </p>
                      <a
                        href={`tel:${col.driverPhone}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-farm-700 hover:text-farm-800 mt-2 hover:underline"
                      >
                        <PhoneIcon className="w-3.5 h-3.5" />
                        <span>{col.driverPhone}</span>
                      </a>
                    </div>

                    {/* Products to hand over */}
                    <div className="bg-white/90 rounded-2xl p-4 border border-emerald-100 shadow-sm">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                        Crates for Handover ({col.estimatedWeight})
                      </span>
                      <div className="mt-1 space-y-1">
                        {col.products.map((p, idx) => (
                          <div key={idx} className="flex items-center justify-between text-xs">
                            <span className="font-bold text-slate-800">🌾 {p.name}</span>
                            <span className="font-semibold text-emerald-800">{p.quantity}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-2">
                        Fulfilling: <strong>{col.buyer}</strong>
                      </p>
                    </div>

                    {/* Pickup point */}
                    <div className="bg-white/90 rounded-2xl p-4 border border-emerald-100 shadow-sm">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                        Collection Point Address
                      </span>
                      <p className="font-bold text-slate-900 text-xs mt-1 flex items-start gap-1.5">
                        <MapPinIcon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{col.collectionPoint}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1 pl-5.5">
                        {col.address}
                      </p>
                    </div>
                  </div>

                  {/* Status Banner */}
                  <div className="bg-white/80 rounded-xl p-3 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircleIcon className="w-5 h-5 text-emerald-600" />
                      <span className="text-slate-700">
                        SmartDispatch AI estimated ETA to farm gate: <strong>08:15 AM</strong>. Please have graded crates labeled.
                      </span>
                    </div>
                    <span className="font-bold text-emerald-800 shrink-0">
                      Route Clustered (35% Fuel Saved) 🌿
                    </span>
                  </div>
                </div>
              ))}

              {/* Subsequent Collections Section */}
              {activeCollections.length > 1 && (
                <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7">
                  <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center justify-between">
                    <span>Upcoming Collections (రాబోయే సేకరణలు)</span>
                    <span className="text-xs font-normal text-slate-500">Next 7 days</span>
                  </h2>

                  <div className="divide-y divide-slate-100">
                    {activeCollections.slice(1).map((item) => (
                      <div
                        key={item.id}
                        className="py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/60 rounded-2xl px-3 transition-colors"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-slate-400">
                              #{item.id}
                            </span>
                            <StatusBadge status={item.status} size="sm" />
                          </div>

                          <h3 className="text-base font-bold text-slate-800">
                            {item.date} • <span className="text-farm-700">{item.timeSlot}</span>
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-slate-600">
                            <span className="font-semibold">
                              🌾 {item.products.map((p) => `${p.quantity} ${p.name}`).join(', ')}
                            </span>
                            <span className="text-slate-300">•</span>
                            <span>Buyer: {item.buyer}</span>
                            <span className="text-slate-300">•</span>
                            <span className="flex items-center gap-1 text-slate-500">
                              <MapPinIcon className="w-3.5 h-3.5 text-farm-600" />
                              {item.collectionPoint}
                            </span>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-3">
                          <div className="text-left sm:text-right">
                            <span className="text-xs font-semibold text-slate-700 block">
                              {item.vehicle.split('(')[0]}
                            </span>
                            <span className="text-[11px] text-slate-400 block">
                              Driver: {item.driverName}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Static Route Map Placeholder (Bhimavaram Collection Hub) */}
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-sm p-5 sm:p-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span>Route map - Bhimavaram Collection Hub</span>
                <span className="text-xs font-normal text-slate-400">
                  (SmartDispatch AI Corridor COR-01)
                </span>
              </h2>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                Live GPS Corridor
              </span>
            </div>

            {/* Static Map visual container with roads, pins, and hubs */}
            <div className="relative w-full h-72 sm:h-80 rounded-2xl bg-gradient-to-br from-slate-100 via-slate-50 to-emerald-50/40 border-2 border-slate-200 overflow-hidden flex flex-col justify-between p-4 sm:p-6 select-none shadow-inner">
              {/* Simulated Map Grid / Roads */}
              <svg
                className="absolute inset-0 w-full h-full opacity-20 pointer-events-none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <pattern
                    id="grid"
                    width="40"
                    height="40"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 40 0 L 0 0 0 40"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
                {/* Road curves */}
                <path
                  d="M 20 200 Q 180 80 400 120 T 750 180"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="6"
                  strokeDasharray="8 6"
                />
                <path
                  d="M 120 40 Q 250 160 380 260"
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="4"
                />
              </svg>

              {/* Map Info Overlay Banner */}
              <div className="relative z-10 flex items-center justify-between bg-white/90 backdrop-blur-md rounded-xl p-3 border border-slate-200 shadow-sm max-w-md">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-farm-600 text-white flex items-center justify-center font-black text-sm shadow">
                    EV
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Bhimavaram Central Hub ⇄ Undi ⇄ Akividu
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Distance: 26.5 km • 14 farm stops active
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  On Schedule
                </span>
              </div>

              {/* Map Pins */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white/95 rounded-xl p-2.5 border border-emerald-300 shadow-sm text-center">
                  <span className="text-base">🏬</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    Somavaram Hub
                  </p>
                  <span className="text-[10px] text-emerald-700 font-semibold block">
                    Starting Point (07:00 AM)
                  </span>
                </div>

                <div className="bg-emerald-600 text-white rounded-xl p-2.5 shadow-md text-center ring-4 ring-emerald-300/50">
                  <span className="text-base">📍</span>
                  <p className="text-xs font-bold mt-0.5">Your Farm Gate</p>
                  <span className="text-[10px] text-emerald-100 font-semibold block">
                    Pickup Slot (08:15 AM)
                  </span>
                </div>

                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200 shadow-sm text-center">
                  <span className="text-base">🚚</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    Undi Junction
                  </p>
                  <span className="text-[10px] text-slate-500 font-semibold block">
                    Crate Consolidation
                  </span>
                </div>

                <div className="bg-white/95 rounded-xl p-2.5 border border-slate-200 shadow-sm text-center">
                  <span className="text-base">🏫</span>
                  <p className="text-xs font-bold text-slate-800 mt-0.5">
                    SRKR Mess Drop
                  </p>
                  <span className="text-[10px] text-blue-700 font-semibold block">
                    Delivery ETA (10:30 AM)
                  </span>
                </div>
              </div>

              {/* Static Route Map Placeholder Label */}
              <div className="relative z-10 text-center">
                <p className="text-xs font-semibold text-slate-400">
                  Route map - Bhimavaram Collection Hub
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
