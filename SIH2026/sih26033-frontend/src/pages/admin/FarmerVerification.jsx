import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../components/common/Toast';
import api from '../../services/api';
import { formatDate } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import {
  ShieldCheckIcon,
  CheckCircleIcon,
  XCircleIcon,
  InformationCircleIcon,
  MagnifyingGlassIcon,
  DocumentCheckIcon,
  IdentificationIcon,
  MapPinIcon,
  PhoneIcon,
  CalendarDaysIcon,
  CheckBadgeIcon,
  XMarkIcon,
  ChatBubbleBottomCenterTextIcon,
  FunnelIcon,
} from '@heroicons/react/24/outline';

const INITIAL_PENDING_FARMERS = [
  {
    id: 'F009',
    name: 'M. Venkanna Chowdary',
    village: 'Palakollu Rural',
    phone: '+91 98488 44556',
    submittedDate: '2026-09-02',
    produceTypes: ['Country Tomatoes', 'Green Chilies', 'Ridge Gourd'],
    acresManaged: 5.5,
    farmingType: 'Organic Natural (ZBNF)',
    documents: [
      { name: 'Aadhaar Card', verified: true, number: 'XXXX-XXXX-4812' },
      { name: 'Land Records (1-B & Adangal)', verified: true, docId: 'WG-PAL-2024-89' },
    ],
    status: 'Pending',
    notes: 'Farmer transitioned to natural farming 3 years ago. Cluster officer confirmed gate collection feasibility.',
  },
  {
    id: 'F010',
    name: 'K. Subrahmanyam',
    village: 'Tanuku Mandalam',
    phone: '+91 98489 55667',
    submittedDate: '2026-09-01',
    produceTypes: ['Red Country Onions', 'Tender Coconut'],
    acresManaged: 3.8,
    farmingType: 'Certified Organic',
    documents: [
      { name: 'Aadhaar Card', verified: true, number: 'XXXX-XXXX-9104' },
      { name: 'Land Records (1-B & Adangal)', verified: true, docId: 'WG-TAN-2023-45' },
    ],
    status: 'Pending',
    notes: 'Regular supplier to Rythu Bazaar; seeking direct bulk contracts for canteens.',
  },
  {
    id: 'F011',
    name: 'B. Somaraju',
    village: 'Bhimavaram South',
    phone: '+91 98490 66778',
    submittedDate: '2026-09-03',
    produceTypes: ['Banginapalli Mangoes', 'Country Papaya'],
    acresManaged: 7.0,
    farmingType: 'Horticulture Specialization',
    documents: [
      { name: 'Aadhaar Card', verified: true, number: 'XXXX-XXXX-3321' },
      { name: 'Land Records (1-B & Adangal)', verified: false, docId: 'Pending Survey No.' },
    ],
    status: 'Pending',
    notes: 'Awaiting updated patta passbook copy from Bhimavaram Tehsildar office.',
  },
];

const INITIAL_REJECTED_FARMERS = [
  {
    id: 'F012',
    name: 'G. Rama Swamy',
    village: 'Akividu Highway',
    phone: '+91 98491 88990',
    submittedDate: '2026-08-28',
    rejectedDate: '2026-08-30',
    produceTypes: ['Commercial Tobacco', 'Hybrid Cotton'],
    acresManaged: 10.0,
    farmingType: 'Commercial Non-Food',
    documents: [
      { name: 'Aadhaar Card', verified: true, number: 'XXXX-XXXX-1122' },
      { name: 'Land Records', verified: false, docId: 'Invalid Crop Declaration' },
    ],
    status: 'Rejected',
    rejectionReason: 'Only edible crops, vegetables, and staples are eligible for FarmDirect marketplace listing.',
  },
];

export default function FarmerVerification() {
  const { user } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('Pending'); // 'Pending' | 'Verified' | 'Rejected'
  const [loading, setLoading] = useState(true);

  // Lists
  const [pendingFarmers, setPendingFarmers] = useState(INITIAL_PENDING_FARMERS);
  const [verifiedFarmers, setVerifiedFarmers] = useState([]);
  const [rejectedFarmers, setRejectedFarmers] = useState(INITIAL_REJECTED_FARMERS);

  // Search & Filters for Verified tab
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVillage, setSelectedVillage] = useState('All');

  // Interactive Action Modals
  const [rejectModalData, setRejectModalData] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const [infoModalData, setInfoModalData] = useState(null);
  const [infoRemarks, setInfoRemarks] = useState('');

  // Fetch verified farmers from api.getFarmers on mount
  useEffect(() => {
    let isMounted = true;
    const fetchFarmersData = async () => {
      try {
        setLoading(true);
        const res = await api.getFarmers({ verified: true });
        if (isMounted && res.success && Array.isArray(res.data)) {
          const formatted = res.data.map((f) => ({
            id: f.id,
            name: f.name,
            village: f.village,
            phone: f.phone,
            submittedDate: f.joinedDate || '2024-03-15',
            verifiedDate: f.joinedDate || '2024-03-16',
            produceTypes: f.produce ? f.produce.map((p) => p.name) : ['Fresh Produce'],
            acresManaged: f.acresManaged || 3.5,
            farmingType: f.farmingType || 'Natural Farming',
            rating: f.rating || 4.8,
            documents: [
              { name: 'Aadhaar Card', verified: true, number: 'Verified' },
              { name: 'Land Records (1-B & Adangal)', verified: true, docId: 'Verified' },
            ],
            status: 'Verified',
          }));
          setVerifiedFarmers(formatted);
        }
      } catch (err) {
        console.error('Failed to load verified farmers:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchFarmersData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered verified list
  const filteredVerified = useMemo(() => {
    return verifiedFarmers.filter((f) => {
      const matchesSearch =
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.village.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.phone.includes(searchQuery);

      const matchesVillage = selectedVillage === 'All' || f.village === selectedVillage;
      return matchesSearch && matchesVillage;
    });
  }, [verifiedFarmers, searchQuery, selectedVillage]);

  // Unique villages for filter dropdown
  const uniqueVillages = useMemo(() => {
    const villages = new Set(verifiedFarmers.map((f) => f.village));
    return ['All', ...Array.from(villages)];
  }, [verifiedFarmers]);

  // Approve action
  const handleApprove = (farmer) => {
    // Remove from pending
    setPendingFarmers((prev) => prev.filter((f) => f.id !== farmer.id));

    // Add to verified
    const approvedFarmer = {
      ...farmer,
      status: 'Verified',
      verifiedDate: new Date().toISOString().split('T')[0],
    };
    setVerifiedFarmers((prev) => [approvedFarmer, ...prev]);

    toast?.success?.(`Farmer ${farmer.name} (${farmer.village}) approved and verified successfully! ✅`);
  };

  // Reject action
  const handleRejectSubmit = () => {
    if (!rejectModalData) return;
    const reason = rejectionReason.trim() || 'Incomplete land record title documentation';

    setPendingFarmers((prev) => prev.filter((f) => f.id !== rejectModalData.id));

    const rejectedFarmer = {
      ...rejectModalData,
      status: 'Rejected',
      rejectedDate: new Date().toISOString().split('T')[0],
      rejectionReason: reason,
    };
    setRejectedFarmers((prev) => [rejectedFarmer, ...prev]);
    toast?.warning?.(`Farmer ${rejectModalData.name} application rejected.`);
    setRejectModalData(null);
    setRejectionReason('');
  };

  // Request More Info
  const handleRequestInfoSubmit = () => {
    if (!infoModalData) return;
    const remarks = infoRemarks.trim() || 'Please re-upload clear scanned copy of 1-B Adangal patta.';
    toast?.info?.(`Clarification request sent to ${infoModalData.name} via SMS: "${remarks}"`);
    setInfoModalData(null);
    setInfoRemarks('');
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center p-6">
        <LoadingSpinner size="lg" color="text-farm-600" />
        <p className="mt-4 text-sm font-medium text-slate-500 animate-pulse">
          Loading farmer verification records...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            Farmer Verification ✅
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review submitted Aadhaar credentials, land records, and produce classifications before granting marketplace badge.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-800 text-xs font-bold border border-amber-200 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
            {pendingFarmers.length} Pending Review
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
            {verifiedFarmers.length} Verified
          </span>
        </div>
      </div>

      {/* Tabs Row: Pending | Verified | Rejected */}
      <div className="flex items-center gap-2 border-b border-slate-200">
        <button
          onClick={() => setActiveTab('Pending')}
          className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'Pending'
              ? 'border-farm-600 text-farm-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Pending Verifications</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === 'Pending'
                ? 'bg-farm-100 text-farm-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {pendingFarmers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('Verified')}
          className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'Verified'
              ? 'border-farm-600 text-farm-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Verified Farmers</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === 'Verified'
                ? 'bg-farm-100 text-farm-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {verifiedFarmers.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('Rejected')}
          className={`px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'Rejected'
              ? 'border-farm-600 text-farm-700'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <span>Rejected Applications</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs ${
              activeTab === 'Rejected'
                ? 'bg-farm-100 text-farm-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {rejectedFarmers.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Pending Farmers Cards */}
      {activeTab === 'Pending' && (
        <div className="space-y-4">
          {pendingFarmers.length === 0 ? (
            <EmptyState
              title="All pending verifications cleared! 🎉"
              description="There are currently no farmer applications awaiting approval."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {pendingFarmers.map((farmer) => (
                <div
                  key={farmer.id}
                  className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                            {farmer.id}
                          </span>
                          <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            Pending Review
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 mt-1.5">
                          {farmer.name}
                        </h3>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                          <MapPinIcon className="w-3.5 h-3.5 text-slate-400" />
                          {farmer.village}, West Godavari
                        </p>
                      </div>

                      <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-black shrink-0">
                        {farmer.name.charAt(0)}
                      </div>
                    </div>

                    {/* Contact & Submission Metadata */}
                    <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100 space-y-1.5 text-xs text-slate-600">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Phone:</span>
                        <span className="font-semibold text-slate-800">{farmer.phone}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Submitted:</span>
                        <span className="font-semibold text-slate-800">
                          {formatDate(farmer.submittedDate)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Land Holding:</span>
                        <span className="font-bold text-farm-800">
                          {farmer.acresManaged} Acres ({farmer.farmingType})
                        </span>
                      </div>
                    </div>

                    {/* Documents: Aadhaar Card & Land Records (Mock Checkmarks) */}
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
                        Submitted Documents
                      </span>
                      <div className="space-y-1.5 text-xs">
                        {farmer.documents.map((doc, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                          >
                            <span className="font-medium text-slate-700 flex items-center gap-2">
                              <DocumentCheckIcon className="w-4 h-4 text-slate-400" />
                              {doc.name}
                            </span>
                            {doc.verified ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                                <CheckCircleIcon className="w-3.5 h-3.5" /> Validated
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                                Pending Scan
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Produce Types */}
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                        Cultivated Produce
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {farmer.produceTypes.map((p, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-farm-50 text-farm-800 border border-farm-200"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>

                    {farmer.notes && (
                      <p className="text-[11px] text-slate-500 italic bg-amber-50/50 p-2 rounded-xl border border-amber-100">
                        &ldquo;{farmer.notes}&rdquo;
                      </p>
                    )}
                  </div>

                  {/* Actions: [Approve] [Reject] [Request More Info] */}
                  <div className="pt-4 border-t border-slate-100 space-y-2">
                    <button
                      onClick={() => handleApprove(farmer)}
                      className="w-full py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 active:bg-farm-800 text-white font-bold text-xs shadow-sm transition-all flex items-center justify-center gap-1.5"
                    >
                      <CheckCircleIcon className="w-4 h-4" />
                      Approve & Verify Farmer
                    </button>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setRejectModalData(farmer)}
                        className="py-2 px-3 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-xs transition-colors flex items-center justify-center gap-1 border border-red-200"
                      >
                        <XCircleIcon className="w-3.5 h-3.5" />
                        Reject
                      </button>

                      <button
                        onClick={() => setInfoModalData(farmer)}
                        className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors flex items-center justify-center gap-1"
                      >
                        <ChatBubbleBottomCenterTextIcon className="w-3.5 h-3.5" />
                        Request Info
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Verified Farmers Table/List with Search */}
      {activeTab === 'Verified' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm space-y-5">
          {/* Search & Village Filter Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <MagnifyingGlassIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search by name, village, or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-farm-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                <FunnelIcon className="w-3.5 h-3.5" />
                Village:
              </span>
              <select
                value={selectedVillage}
                onChange={(e) => setSelectedVillage(e.target.value)}
                className="text-xs font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-700 focus:ring-2 focus:ring-farm-500 focus:outline-none"
              >
                {uniqueVillages.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table of Verified Farmers */}
          {filteredVerified.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No verified farmers match the filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-y border-slate-200/80">
                  <tr>
                    <th className="py-3 px-4">Farmer ID & Name</th>
                    <th className="py-3 px-4">Village / Mandal</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Acres & Type</th>
                    <th className="py-3 px-4">Primary Produce</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVerified.map((farmer) => (
                    <tr key={farmer.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-medium text-slate-900">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-farm-100 text-farm-800 font-bold flex items-center justify-center text-xs">
                            {farmer.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold block text-slate-900">{farmer.name}</span>
                            <span className="font-mono text-[10px] text-slate-400">{farmer.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {farmer.village}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        {farmer.phone}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800">{farmer.acresManaged} Acres</span>
                        <span className="block text-[11px] text-slate-500">{farmer.farmingType}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="line-clamp-1 max-w-xs font-medium text-slate-700">
                          {Array.isArray(farmer.produceTypes) ? farmer.produceTypes.join(', ') : farmer.produceTypes}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                          <CheckBadgeIcon className="w-3.5 h-3.5 text-emerald-600" />
                          Verified
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Rejected Applications */}
      {activeTab === 'Rejected' && (
        <div className="space-y-4">
          {rejectedFarmers.length === 0 ? (
            <EmptyState
              title="No rejected applications"
              description="All submitted farmer profiles adhere to platform compliance."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rejectedFarmers.map((farmer) => (
                <div
                  key={farmer.id}
                  className="bg-white rounded-3xl border border-red-100 p-6 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {farmer.id}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 mt-1">
                        {farmer.name}
                      </h3>
                      <p className="text-xs text-slate-500">{farmer.village}</p>
                    </div>
                    <span className="text-xs font-bold text-red-700 bg-red-50 px-2.5 py-0.5 rounded-full border border-red-200">
                      Rejected
                    </span>
                  </div>

                  <div className="p-3 bg-red-50/50 rounded-2xl border border-red-100 text-xs text-red-800 space-y-1">
                    <span className="font-bold block">Rejection Reason:</span>
                    <p className="text-red-700 leading-relaxed">
                      {farmer.rejectionReason || 'Produce category or land records non-compliant.'}
                    </p>
                  </div>

                  <div className="text-[11px] text-slate-400 flex justify-between">
                    <span>Submitted: {formatDate(farmer.submittedDate)}</span>
                    <span>Rejected: {formatDate(farmer.rejectedDate)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal: Reject Farmer with Reason */}
      {rejectModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Reject Farmer Application
                </h3>
                <p className="text-xs text-slate-500">
                  Farmer: {rejectModalData.name} ({rejectModalData.village})
                </p>
              </div>
              <button
                onClick={() => setRejectModalData(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Specify Reason for Rejection *
              </label>
              <textarea
                rows="3"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="e.g. Land survey passbook number does not match West Godavari Revenue record."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-red-500 focus:outline-none"
              ></textarea>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRejectModalData(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectSubmit}
                className="px-5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Request More Info */}
      {infoModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Request Additional Information
                </h3>
                <p className="text-xs text-slate-500">
                  Farmer: {infoModalData.name} ({infoModalData.phone})
                </p>
              </div>
              <button
                onClick={() => setInfoModalData(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                SMS / WhatsApp Clarification Request *
              </label>
              <textarea
                rows="3"
                value={infoRemarks}
                onChange={(e) => setInfoRemarks(e.target.value)}
                placeholder="e.g. Please re-upload your 1-B Adangal document or provide survey number for Bhimavaram village."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-farm-500 focus:outline-none"
              ></textarea>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setInfoModalData(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRequestInfoSubmit}
                className="px-5 py-2 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-xs shadow-sm"
              >
                Send Request via SMS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
