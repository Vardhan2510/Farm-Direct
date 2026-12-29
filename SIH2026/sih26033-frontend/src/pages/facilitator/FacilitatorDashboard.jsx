import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import api from '../../services/api';
import { formatCurrency, formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  UsersIcon,
  ShieldCheckIcon,
  TruckIcon,
  MapIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  PlusIcon,
  CalendarDaysIcon,
  CheckIcon,
  ArrowPathIcon,
  BuildingOffice2Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function FacilitatorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(true);

  // Today's tasks state
  const [verificationVisits, setVerificationVisits] = useState([
    {
      id: 'VV01',
      farmerName: 'Srinivas Murthy',
      village: 'Eluru Outskirts',
      time: '09:30 AM',
      produce: 'Swarna Rice, Hybrid Tomatoes',
      acres: '8.5 Acres',
      phone: '+91 98485 67890',
      status: 'Scheduled',
    },
    {
      id: 'VV02',
      farmerName: 'Nageswara Rao',
      village: 'Kalla Mandalam, Bhimavaram',
      time: '11:15 AM',
      produce: 'Tender Coconut, Banana',
      acres: '4.0 Acres',
      phone: '+91 98488 11223',
      status: 'In Progress',
    },
    {
      id: 'VV03',
      farmerName: 'Venkatesh Varma',
      village: 'Palakollu Rural',
      time: '03:45 PM',
      produce: 'Green Chilies, Drumsticks',
      acres: '3.2 Acres',
      phone: '+91 98489 22334',
      status: 'Scheduled',
    },
  ]);

  const [collectionPickups, setCollectionPickups] = useState([
    {
      id: 'CP01',
      farm: 'Ravi Kumar Farm Gate',
      village: 'Bhimavaram South',
      products: 'Vine Tomatoes (350 kg), Sona Masoori (500 kg)',
      time: '07:30 AM',
      vehicle: 'Tata Ace EV #AP-37-TR-1024',
      status: 'Completed',
    },
    {
      id: 'CP02',
      farm: 'Suresh Verma Natural Orchards',
      village: 'Palakollu Mandi Gate',
      products: 'Guntur Green Chilies (180 kg)',
      time: '10:00 AM',
      vehicle: 'Mahindra Zor EV #AP-37-TR-2048',
      status: 'In Transit',
    },
    {
      id: 'CP03',
      farm: 'Lakshmi Devi Organic Plot',
      village: 'Tanuku Rural Center',
      products: 'Country Red Onions (800 kg)',
      time: '02:00 PM',
      vehicle: 'Tata Ace EV #AP-37-TR-1024',
      status: 'Scheduled',
    },
    {
      id: 'CP04',
      farm: 'Annapurna Spices Farm',
      village: 'Amalapuram Canal Road',
      products: 'Fresh Farm Ginger (140 kg)',
      time: '04:30 PM',
      vehicle: 'E-Rickshaw Cargo #AP-37-TR-0912',
      status: 'Scheduled',
    },
  ]);

  // Quick Action Modals
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);

  // New Farmer verification form
  const [newFarmerData, setNewFarmerData] = useState({
    name: '',
    village: 'Bhimavaram',
    phone: '',
    produce: 'Tomato',
    acres: '2.5',
    time: '10:00 AM',
  });

  // Schedule Collection form
  const [newCollectionData, setNewCollectionData] = useState({
    farm: '',
    village: 'Bhimavaram',
    products: '',
    time: '08:00 AM',
    vehicle: 'Tata Ace EV (Electric Mini Truck)',
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 450);
    return () => clearTimeout(timer);
  }, []);

  const handleCompleteVisit = (id) => {
    setVerificationVisits((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: 'Completed' } : v))
    );
    toast?.success?.('Farmer verification marked as completed!');
  };

  const handleUpdatePickupStatus = (id) => {
    setCollectionPickups((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextStatus =
          p.status === 'Scheduled'
            ? 'In Transit'
            : p.status === 'In Transit'
            ? 'Completed'
            : 'Scheduled';
        return { ...p, status: nextStatus };
      })
    );
    toast?.info?.('Collection pickup status updated');
  };

  const handleAddVerification = (e) => {
    e.preventDefault();
    if (!newFarmerData.name || !newFarmerData.phone) {
      toast?.error?.('Please enter farmer name and phone number');
      return;
    }
    const newVisit = {
      id: `VV0${verificationVisits.length + 1}`,
      farmerName: newFarmerData.name,
      village: newFarmerData.village,
      time: newFarmerData.time,
      produce: newFarmerData.produce,
      acres: `${newFarmerData.acres} Acres`,
      phone: newFarmerData.phone,
      status: 'Scheduled',
    };
    setVerificationVisits((prev) => [newVisit, ...prev]);
    setShowVerifyModal(false);
    setNewFarmerData({
      name: '',
      village: 'Bhimavaram',
      phone: '',
      produce: 'Tomato',
      acres: '2.5',
      time: '10:00 AM',
    });
    toast?.success?.('Farmer verification visit scheduled!');
  };

  const handleAddCollection = (e) => {
    e.preventDefault();
    if (!newCollectionData.farm || !newCollectionData.products) {
      toast?.error?.('Please enter farm location and produce details');
      return;
    }
    const newPickup = {
      id: `CP0${collectionPickups.length + 1}`,
      farm: newCollectionData.farm,
      village: newCollectionData.village,
      products: newCollectionData.products,
      time: newCollectionData.time,
      vehicle: newCollectionData.vehicle,
      status: 'Scheduled',
    };
    setCollectionPickups((prev) => [newPickup, ...prev]);
    setShowScheduleModal(false);
    setNewCollectionData({
      farm: '',
      village: 'Bhimavaram',
      products: '',
      time: '08:00 AM',
      vehicle: 'Tata Ace EV (Electric Mini Truck)',
    });
    toast?.success?.('Produce collection pickup scheduled!');
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
        <LoadingSpinner size="lg" color="text-farm-600" />
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Loading field operations center...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-farm-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-bold uppercase tracking-wider text-emerald-200 mb-3">
              <MapPinIcon className="w-3.5 h-3.5" />
              West Godavari Facilitation Center • Bhimavaram Cluster
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight">
              Field Operations 📱
            </h1>
            <p className="mt-2 text-emerald-100 text-sm sm:text-base max-w-2xl">
              Real-time village ground coordination for farmer onboarding, Aadhaar & land title verification, and EV harvest crate pickups.
            </p>
          </div>

          {/* Quick Actions (Large Primary Buttons) */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setShowVerifyModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-farm-950 font-bold text-sm shadow-md transition-all duration-200 active:scale-95"
            >
              <ShieldCheckIcon className="w-5 h-5 stroke-[2.5]" />
              Verify New Farmer
            </button>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-sm backdrop-blur-sm border border-white/20 transition-all duration-200 active:scale-95"
            >
              <TruckIcon className="w-5 h-5 stroke-[2.5]" />
              Schedule Collection
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards (4 in a row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* KPI 1: Farmers Registered */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Farmers Registered
            </span>
            <span className="p-2.5 rounded-xl bg-farm-50 text-farm-700">
              <UsersIcon className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">48</span>
            <span className="text-xs font-semibold text-farm-700 bg-farm-50 px-2 py-0.5 rounded-full">
              +6 this week
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Active producers in Godavari hub</p>
        </div>

        {/* KPI 2: Pending Verifications */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Pending Verifications
            </span>
            <span className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
              <ShieldCheckIcon className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-amber-600">6</span>
            <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full">
              3 today
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Requires physical land check</p>
        </div>

        {/* KPI 3: Collections Today */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Collections Today
            </span>
            <span className="p-2.5 rounded-xl bg-blue-50 text-blue-700">
              <TruckIcon className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">14</span>
            <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
              4,250 kg
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Pickups from farm gates</p>
        </div>

        {/* KPI 4: Active Routes */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Routes
            </span>
            <span className="p-2.5 rounded-xl bg-purple-50 text-purple-700">
              <MapIcon className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">3</span>
            <span className="text-xs font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full">
              88% capacity
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Corridors optimized by AI</p>
        </div>
      </div>

      {/* Main Grid: Today's Tasks & Field Coverage Map */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Today's Tasks */}
        <div className="lg:col-span-2 space-y-8">
          {/* Sub-section A: Farmer Verification Visits */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span>Farmer Verification Visits</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                    {verificationVisits.length}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Scheduled physical farm inspections for digital onboarding
                </p>
              </div>
              <button
                onClick={() => setShowVerifyModal(true)}
                className="text-xs font-bold text-farm-700 hover:text-farm-800 bg-farm-50 px-3 py-1.5 rounded-lg border border-farm-200 flex items-center gap-1"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                Add Visit
              </button>
            </div>

            <div className="space-y-3">
              {verificationVisits.map((visit) => (
                <div
                  key={visit.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {visit.id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {visit.farmerName}
                      </h3>
                      <StatusBadge status={visit.status} size="sm" />
                      <span className="text-xs font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                        {visit.acres}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                      <span className="flex items-center gap-1">
                        <MapPinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {visit.village}
                      </span>
                      <span className="flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        Today at {visit.time}
                      </span>
                      <span className="sm:col-span-2 text-slate-500">
                        Produce: <span className="font-semibold text-slate-700">{visit.produce}</span>
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 gap-2 shrink-0">
                    <a
                      href={`tel:${visit.phone}`}
                      className="text-xs font-bold text-slate-600 hover:text-farm-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg flex items-center gap-1"
                    >
                      <PhoneIcon className="w-3.5 h-3.5" />
                      Call
                    </a>
                    {visit.status !== 'Completed' ? (
                      <button
                        onClick={() => handleCompleteVisit(visit.id)}
                        className="text-xs font-bold text-white bg-farm-600 hover:bg-farm-700 px-3 py-1.5 rounded-lg shadow-sm flex items-center gap-1 transition-colors"
                      >
                        <CheckIcon className="w-3.5 h-3.5" />
                        Mark Verified
                      </button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                        <CheckCircleIcon className="w-4 h-4 text-emerald-600" /> Done
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sub-section B: Collection Pickups */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span>Farm Gate Collection Pickups</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
                    {collectionPickups.length}
                  </span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Consolidated dispatch trucks collecting harvested produce
                </p>
              </div>
              <button
                onClick={() => setShowScheduleModal(true)}
                className="text-xs font-bold text-farm-700 hover:text-farm-800 bg-farm-50 px-3 py-1.5 rounded-lg border border-farm-200 flex items-center gap-1"
              >
                <PlusIcon className="w-3.5 h-3.5" />
                Schedule Pickup
              </button>
            </div>

            <div className="space-y-3">
              {collectionPickups.map((pickup) => (
                <div
                  key={pickup.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {pickup.id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900">
                        {pickup.farm}
                      </h3>
                      <StatusBadge status={pickup.status} size="sm" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                      <span className="flex items-center gap-1">
                        <MapPinIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {pickup.village}
                      </span>
                      <span className="flex items-center gap-1">
                        <ClockIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        Pickup Time: {pickup.time}
                      </span>
                      <span className="sm:col-span-2 text-slate-700 font-medium">
                        Crates: <span className="font-bold text-farm-800">{pickup.products}</span>
                      </span>
                      <span className="sm:col-span-2 text-slate-400 flex items-center gap-1">
                        <TruckIcon className="w-3.5 h-3.5 text-slate-400" />
                        Assigned: {pickup.vehicle}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 gap-2 shrink-0">
                    <button
                      onClick={() => handleUpdatePickupStatus(pickup.id)}
                      className="text-xs font-bold text-farm-700 hover:text-farm-800 bg-farm-50 hover:bg-farm-100 px-3 py-2 rounded-xl border border-farm-200 transition-colors flex items-center gap-1.5"
                    >
                      <ArrowPathIcon className="w-3.5 h-3.5" />
                      Update Status
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Map Placeholder & Cluster Coverage */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <MapIcon className="w-5 h-5 text-farm-600" />
                Cluster Coverage Area
              </h2>
              <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Live GPS Sync
              </span>
            </div>

            {/* Map Placeholder: Field coverage area - Bhimavaram Cluster */}
            <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-5 text-white overflow-hidden min-h-[360px] flex flex-col justify-between border border-slate-700 shadow-inner">
              {/* Simulated Map Grid Lines & Radar */}
              <div className="absolute inset-0 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none"></div>

              {/* Map Title Tag */}
              <div className="relative z-10 flex items-center justify-between">
                <div className="bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-700 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  Field coverage area - Bhimavaram Cluster
                </div>
                <span className="text-[11px] text-slate-400 font-mono">Radius: 25 km</span>
              </div>

              {/* Cluster Nodes Visualization */}
              <div className="relative z-10 my-8 space-y-4 text-xs">
                {/* Bhimavaram Central Hub */}
                <div className="flex items-center gap-3 bg-emerald-900/40 p-2.5 rounded-xl border border-emerald-500/40">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center font-bold text-sm shadow-md">
                    🏢
                  </div>
                  <div>
                    <span className="font-bold text-white block">Bhimavaram Central Agri Hub</span>
                    <span className="text-[11px] text-emerald-300">HQ • Cold Storage & Quality Gate</span>
                  </div>
                </div>

                {/* Village Collection Nodes */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded-lg bg-slate-800/70 border border-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    <div>
                      <span className="font-semibold block text-slate-200">Palakollu Node</span>
                      <span className="text-[10px] text-slate-400">8 km • 4 pickups</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/70 border border-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <div>
                      <span className="font-semibold block text-slate-200">Tanuku Node</span>
                      <span className="text-[10px] text-slate-400">12 km • 6 pickups</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/70 border border-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-400"></span>
                    <div>
                      <span className="font-semibold block text-slate-200">Narsapur Coastal</span>
                      <span className="text-[10px] text-slate-400">14 km • 2 pickups</span>
                    </div>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-800/70 border border-slate-700 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                    <div>
                      <span className="font-semibold block text-slate-200">Tadepalligudem</span>
                      <span className="text-[10px] text-slate-400">16 km • 2 pickups</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Map Footer Status */}
              <div className="relative z-10 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  3 EV Freight Vans En Route
                </span>
                <span>West Godavari APMC</span>
              </div>
            </div>

            {/* Field Agent Notes */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
              <span className="font-bold text-slate-800 block">Facilitator Protocol Reminder</span>
              <p className="text-slate-600 leading-relaxed">
                Always ensure Aadhaar number and Patta passbook match before approving farmer status. Tag produce batch crates with QR codes prior to loading into EV van.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal 1: Verify New Farmer Form */}
      {showVerifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Verify New Farmer Onboarding
                </h3>
                <p className="text-xs text-slate-500">
                  Schedule on-site farm visit and Aadhaar verification
                </p>
              </div>
              <button
                onClick={() => setShowVerifyModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddVerification} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Farmer Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rama Krishna Rao"
                  value={newFarmerData.name}
                  onChange={(e) => setNewFarmerData({ ...newFarmerData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Village / Mandal *
                  </label>
                  <select
                    value={newFarmerData.village}
                    onChange={(e) => setNewFarmerData({ ...newFarmerData, village: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  >
                    <option value="Bhimavaram">Bhimavaram</option>
                    <option value="Palakollu">Palakollu</option>
                    <option value="Tanuku">Tanuku</option>
                    <option value="Narsapur">Narsapur</option>
                    <option value="Tadepalligudem">Tadepalligudem</option>
                    <option value="Amalapuram">Amalapuram</option>
                    <option value="Eluru">Eluru</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98480 00000"
                    value={newFarmerData.phone}
                    onChange={(e) => setNewFarmerData({ ...newFarmerData, phone: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Primary Produce *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tomatoes, Chilies"
                    value={newFarmerData.produce}
                    onChange={(e) => setNewFarmerData({ ...newFarmerData, produce: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Acres Managed
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={newFarmerData.acres}
                    onChange={(e) => setNewFarmerData({ ...newFarmerData, acres: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowVerifyModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm"
                >
                  Schedule Verification Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Schedule Collection Pickup Form */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Schedule Produce Collection
                </h3>
                <p className="text-xs text-slate-500">
                  Assign freight vehicle pickup at farm gate
                </p>
              </div>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCollection} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Farm Name / Gate *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Venkata Rao Horticulture Orchards"
                  value={newCollectionData.farm}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, farm: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Village Cluster *
                  </label>
                  <select
                    value={newCollectionData.village}
                    onChange={(e) => setNewCollectionData({ ...newCollectionData, village: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  >
                    <option value="Bhimavaram">Bhimavaram</option>
                    <option value="Palakollu">Palakollu</option>
                    <option value="Tanuku">Tanuku</option>
                    <option value="Narsapur">Narsapur</option>
                    <option value="Tadepalligudem">Tadepalligudem</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Pickup Time
                  </label>
                  <input
                    type="text"
                    value={newCollectionData.time}
                    onChange={(e) => setNewCollectionData({ ...newCollectionData, time: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Produce & Quantities (kg) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Banginapalli Mangoes (450 kg), Drumstick (150 kg)"
                  value={newCollectionData.products}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, products: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Assign Logistics Vehicle
                </label>
                <select
                  value={newCollectionData.vehicle}
                  onChange={(e) => setNewCollectionData({ ...newCollectionData, vehicle: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-farm-500 focus:outline-none"
                >
                  <option value="Tata Ace EV (Electric Mini Truck)">Tata Ace EV (Electric Mini Truck - 1 Ton)</option>
                  <option value="Mahindra Zor Grand Cargo (3W EV)">Mahindra Zor Grand Cargo (3W EV - 500 kg)</option>
                  <option value="Piaggio Ape E-City Van">Piaggio Ape E-City Van (400 kg)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowScheduleModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm"
                >
                  Confirm Pickup Schedule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
