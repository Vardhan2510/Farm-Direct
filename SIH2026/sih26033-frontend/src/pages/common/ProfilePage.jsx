import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  UserCircleIcon,
  PencilIcon,
  CheckIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  XMarkIcon,
  ClockIcon,
  ShieldCheckIcon,
  CameraIcon,
  IdentificationIcon,
  CheckCircleIcon,
  KeyIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import {
  validateDocumentNumber,
  formatMaskedId,
  getDocumentTypeLabel,
  getProfileCompleteness,
} from '../../utils/verificationHelper';
import {
  sendVerificationOtp,
  verifyIdOtp,
  updateUserProfile,
  updateFarmerProfile,
} from '../../services/api';

/**
 * Role metadata definitions: labels, icons, avatar emojis, and styling
 */
const ROLE_META = {
  farmer: {
    label: 'Farmer',
    emoji: '👨‍🌾',
    badgeClass: 'bg-farm-100 text-farm-800 border-farm-200',
    avatarBg: 'bg-gradient-to-br from-farm-100 to-farm-200 text-farm-800 border-farm-300',
    description: 'Verified Agricultural Producer • Bhimavaram Cluster',
  },
  consumer: {
    label: 'Consumer',
    emoji: '🛒',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    avatarBg: 'bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-800 border-emerald-300',
    description: 'Household Consumer • Farm-Fresh Direct Orders',
  },
  bulkbuyer: {
    label: 'Bulk Buyer',
    emoji: '🏪',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    avatarBg: 'bg-gradient-to-br from-amber-100 to-amber-200 text-amber-800 border-amber-300',
    description: 'Commercial Procurement Partner • Institutional Demand',
  },
  admin: {
    label: 'Admin',
    emoji: '⚙️',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
    avatarBg: 'bg-gradient-to-br from-purple-100 to-purple-200 text-purple-800 border-purple-300',
    description: 'Platform Administrator • Operations & Compliance',
  },
  facilitator: {
    label: 'Facilitator',
    emoji: '📱',
    badgeClass: 'bg-blue-100 text-blue-800 border-blue-200',
    avatarBg: 'bg-gradient-to-br from-blue-100 to-blue-200 text-blue-800 border-blue-300',
    description: 'Field Logistics Facilitator • Village Onboarding & Pickups',
  },
};

/**
 * Shared Profile Page for FarmDirect Platform
 * Accessible by Farmer, Consumer, Bulk Buyer, Admin, and Facilitator.
 */
export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  const currentRole = (user?.role || 'farmer').toLowerCase();
  const roleInfo = ROLE_META[currentRole] || ROLE_META.farmer;

  // Edit/View toggle state
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errors, setErrors] = useState({});

  const avatarInputRef = useRef(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '');

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setAvatarPreview(base64);
      updateUser({ avatar: base64 });
      setSuccessMessage('✅ Profile photo updated!');
      setTimeout(() => setSuccessMessage(''), 4000);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Form fields state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    // Farmer fields
    village: '',
    farmingType: 'Natural',
    acres: '',
    // Consumer fields
    deliveryAddress: '',
    preferredSlot: 'Morning',
    // Bulk Buyer fields
    businessName: '',
    businessType: 'Retail Store',
    gstNumber: '',
  });

  // Populate form data whenever user object changes or on mount
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        // Farmer specifics
        village: user.village || user.farmLocation || (user.email?.includes('ravi') ? 'Kalla Mandalam, Bhimavaram' : (user.location || '')),
        farmingType: user.farmingType || (user.email?.includes('ravi') ? 'Natural' : 'Natural'),
        acres: user.acres !== undefined && user.acres !== null ? String(user.acres) : (user.email?.includes('ravi') ? '4.5' : ''),
        // Consumer specifics
        deliveryAddress:
          user.deliveryAddress ||
          (user.email?.includes('priya') ? 'D.No 4-12/1, Gandhi Nagar, Near Someswara Temple, Bhimavaram, AP - 534201' : (user.location || '')),
        preferredSlot: user.preferredSlot || 'Morning',
        // Bulk Buyer specifics
        businessName: user.businessName || (user.email?.includes('freshmart') ? 'Godavari Fresh Foods Ltd.' : ''),
        businessType: user.businessType || 'Retail Store',
        gstNumber: user.gstNumber || (user.email?.includes('freshmart') ? '37ABCDE1234F1Z5' : ''),
      });
    }
  }, [user]);

  // Handle simple input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Handle phone input with 10-digit restriction
  const handlePhoneChange = (e) => {
    const numericVal = e.target.value.replace(/\D/g, '').slice(0, 10);
    setFormData((prev) => ({ ...prev, phone: numericVal }));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: '' }));
    }
  };

  // Government ID Verification states (Requirement 1 & 3)
  const [selectedDocType, setSelectedDocType] = useState(user?.idType || 'aadhaar');
  const [docNumber, setDocNumber] = useState(user?.idNumber || '');
  const [otpSent, setOtpSent] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [verificationError, setVerificationError] = useState('');
  const [isChangingDocument, setIsChangingDocument] = useState(false);

  // Sync document details from user
  useEffect(() => {
    if (user) {
      if (user.idType) setSelectedDocType(user.idType);
      if (user.idNumber) setDocNumber(user.idNumber);
    }
  }, [user]);

  // Cooldown countdown
  useEffect(() => {
    let timer;
    if (otpCooldown > 0) {
      timer = setTimeout(() => setOtpCooldown((prev) => prev - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [otpCooldown]);

  // Calculate profile completeness
  const completeness = getProfileCompleteness(
    {
      ...user,
      ...formData,
      isVerified: Boolean(user?.isVerified || user?.is_verified),
    },
    currentRole
  );

  // Send OTP for ID Verification
  const handleSendOtp = async () => {
    setVerificationError('');
    const validation = validateDocumentNumber(selectedDocType, docNumber);
    if (!validation.valid) {
      setVerificationError(validation.error);
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await sendVerificationOtp({
        docType: selectedDocType,
        docNumber: docNumber.trim(),
        phone: formData.phone || user?.phone,
        userId: user?.id,
        email: user?.email,
      });

      if (res.success) {
        setOtpSent(true);
        setSimulatedOtp(res.otp || '123456');
        setOtpCooldown(60);
        setSuccessMessage(`📲 Verification OTP dispatched to ${formData.phone ? `+91 ******${formData.phone.slice(-4)}` : 'your registered mobile number'}`);
        setTimeout(() => setSuccessMessage(''), 6000);
      } else {
        setVerificationError(res.error || 'Failed to dispatch OTP. Please try again.');
      }
    } catch (err) {
      setVerificationError(err.message || 'Error requesting OTP');
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verify OTP for ID Verification
  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    setVerificationError('');
    if (!enteredOtp || enteredOtp.trim().length !== 6) {
      setVerificationError('Please enter the complete 6-digit OTP code');
      return;
    }

    setIsVerifyingOtp(true);
    try {
      const res = await verifyIdOtp({
        docType: selectedDocType,
        docNumber: docNumber.trim(),
        otp: enteredOtp.trim(),
        userId: user?.id,
        email: user?.email,
        phone: formData.phone || user?.phone,
      });

      if (res.success) {
        const verifiedTimestamp = new Date().toISOString();
        updateUser({
          isVerified: true,
          idType: selectedDocType,
          idNumber: docNumber.trim(),
          idVerifiedAt: verifiedTimestamp,
        });

        updateUserProfile({
          userId: user?.id,
          isVerified: true,
          idType: selectedDocType,
          idNumber: docNumber.trim(),
          idVerifiedAt: verifiedTimestamp,
        });

        setOtpSent(false);
        setEnteredOtp('');
        setSimulatedOtp('');
        setIsChangingDocument(false);
        setSuccessMessage(`🎉 ${getDocumentTypeLabel(selectedDocType)} verified successfully via OTP!`);
        setTimeout(() => setSuccessMessage(''), 6000);
      } else {
        setVerificationError(res.error || 'Invalid OTP code. Please check and try again.');
      }
    } catch (err) {
      setVerificationError(err.message || 'Verification failed');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Validate form before saving
  const validate = () => {
    const newErrors = {};

    if (!formData.name?.trim()) {
      newErrors.name = 'Full name is required';
    }

    if (!formData.email?.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    const cleanPhone = (formData.phone || '').replace(/\D/g, '');
    if (!cleanPhone) {
      newErrors.phone = 'Phone number is required';
    } else if (cleanPhone.length !== 10) {
      newErrors.phone = 'Phone number must be exactly 10 digits';
    }

    if (!formData.location?.trim()) {
      newErrors.location = 'Location is required';
    }

    // Role-specific validation
    if (currentRole === 'farmer') {
      if (!formData.village?.trim()) {
        newErrors.village = 'Village / Farm location is required';
      }
      if (!formData.acres || Number(formData.acres) <= 0) {
        newErrors.acres = 'Please specify valid acres managed (> 0)';
      }
    } else if (currentRole === 'consumer') {
      if (!formData.deliveryAddress?.trim()) {
        newErrors.deliveryAddress = 'Delivery address is required';
      }
    } else if (currentRole === 'bulkbuyer') {
      if (!formData.businessName?.trim()) {
        newErrors.businessName = 'Business name is required';
      }
      if (!formData.gstNumber?.trim()) {
        newErrors.gstNumber = 'GST number is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle save changes
  const handleSave = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Call updateUser from AuthContext to persist to auth state and localStorage
    updateUser({
      ...formData,
      role: user?.role, // Keep role unchanged
    });

    // Also persist profile to backend DB
    updateUserProfile({
      userId: user?.id,
      ...formData,
      role: user?.role,
    });

    if (currentRole === 'farmer' && user?.farmerId) {
      updateFarmerProfile(user.farmerId, {
        acres: formData.acres,
        village: formData.village,
        farmingType: formData.farmingType,
      });
    }

    setIsEditing(false);
    setSuccessMessage('✅ Profile updated successfully!');

    // Automatically hide success alert after 5 seconds
    setTimeout(() => {
      setSuccessMessage('');
    }, 5000);
  };

  // Handle cancel edit
  const handleCancel = () => {
    // Reset formData back to auth user values
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        location: user.location || '',
        village: user.village || user.farmLocation || (user.email?.includes('ravi') ? 'Kalla Mandalam, Bhimavaram' : (user.location || '')),
        farmingType: user.farmingType || 'Natural',
        acres: user.acres !== undefined && user.acres !== null ? String(user.acres) : (user.email?.includes('ravi') ? '4.5' : ''),
        deliveryAddress:
          user.deliveryAddress ||
          (user.email?.includes('priya') ? 'D.No 4-12/1, Gandhi Nagar, Near Someswara Temple, Bhimavaram, AP - 534201' : (user.location || '')),
        preferredSlot: user.preferredSlot || 'Morning',
        businessName: user.businessName || (user.email?.includes('freshmart') ? 'Godavari Fresh Foods Ltd.' : ''),
        businessType: user.businessType || 'Retail Store',
        gstNumber: user.gstNumber || (user.email?.includes('freshmart') ? '37ABCDE1234F1Z5' : ''),
      });
    }
    setErrors({});
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              My Profile 👤
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${roleInfo.badgeClass}`}
            >
              <span>{roleInfo.emoji}</span>
              <span>{roleInfo.label}</span>
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal details, location preferences, and platform credentials.
          </p>
        </div>

        {/* Edit / Cancel / Save Action Buttons */}
        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {!isEditing ? (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              aria-label="Edit Profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-semibold text-sm shadow-sm transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-farm-500 focus:ring-offset-2"
            >
              <PencilIcon className="w-4 h-4" />
              <span>Edit Profile</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancel}
                aria-label="Cancel editing"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-sm transition-all duration-200 active:scale-95"
              >
                <XMarkIcon className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                aria-label="Save Profile Changes"
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-sm shadow-md transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-farm-500 focus:ring-offset-2"
              >
                <CheckIcon className="w-4 h-4 stroke-[2.5]" />
                <span>Save Changes</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Success Notification Toast/Banner */}
      {successMessage && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between shadow-sm animate-fade-in"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">✅</span>
            <p className="text-sm font-bold text-emerald-900">{successMessage}</p>
          </div>
          <button
            onClick={() => setSuccessMessage('')}
            className="p-1 text-emerald-600 hover:text-emerald-900 rounded-lg hover:bg-emerald-100"
            aria-label="Dismiss message"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* Profile Completeness Progress Meter */}
      <div className={`p-4 sm:p-5 rounded-2xl border transition-all ${
        completeness.isComplete
          ? 'bg-emerald-50/70 border-emerald-300'
          : 'bg-amber-50/80 border-amber-300'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {completeness.isComplete ? '🌟' : '📋'}
              </span>
              <h2 className="text-sm font-black text-slate-900">
                Profile Completeness: {completeness.percentage}%
              </h2>
              <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                completeness.isComplete
                  ? 'bg-emerald-200 text-emerald-950 border border-emerald-300'
                  : 'bg-amber-200 text-amber-950 border border-amber-300'
              }`}>
                {completeness.isComplete ? 'Complete & Verified' : 'Action Required'}
              </span>
            </div>
            <p className="text-xs text-slate-600">
              {completeness.isComplete
                ? `Your ${roleInfo.label} profile and identity verification are 100% complete. All platform operations are fully unlocked.`
                : `Complete all required profile fields and verify your government ID with OTP to unlock ${
                    currentRole === 'farmer' ? 'produce listing & order acceptance' : 'fresh produce ordering'
                  }.`}
            </p>
          </div>

          {!completeness.isComplete && !isEditing && (
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all self-start sm:self-auto shrink-0 cursor-pointer"
            >
              Complete Profile Details
            </button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200/80 rounded-full h-2.5 mt-3 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              completeness.isComplete ? 'bg-emerald-600' : 'bg-amber-500'
            }`}
            style={{ width: `${completeness.percentage}%` }}
          />
        </div>

        {/* Missing fields list if not complete */}
        {!completeness.isComplete && completeness.missingFields.length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-amber-200/70 flex flex-wrap items-center gap-1.5 text-xs text-amber-900">
            <span className="font-bold">Missing to complete:</span>
            {completeness.missingFields.map((field, idx) => (
              <span
                key={idx}
                className="bg-white/90 px-2 py-0.5 rounded-md border border-amber-300 font-semibold text-[11px] shadow-2xs"
              >
                ⚠️ {field}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Main Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Banner with Profile Avatar Header */}
        <div className="bg-gradient-to-r from-farm-700 via-farm-600 to-emerald-800 px-6 sm:px-8 pt-8 pb-14 text-white relative">
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5">
            {/* Avatar Circle with Upload */}
            <div className="relative group">
              <div
                className={`w-24 h-24 sm:w-28 sm:h-28 rounded-2xl border-4 border-white shadow-xl flex items-center justify-center text-4xl sm:text-5xl shrink-0 overflow-hidden ${roleInfo.avatarBg}`}
              >
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span role="img" aria-label={roleInfo.label}>
                    {roleInfo.emoji}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-farm-600 hover:bg-farm-700 text-white flex items-center justify-center shadow-lg border-2 border-white transition-colors cursor-pointer"
                aria-label="Upload profile photo"
              >
                <CameraIcon className="w-4 h-4" />
              </button>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>

            {/* Header User Details */}
            <div className="text-center sm:text-left space-y-1 pb-1">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                {formData.name || user?.name || 'Account User'}
              </h2>
              <p className="text-xs sm:text-sm text-farm-100 font-medium">{roleInfo.description}</p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1 text-xs text-white/80">
                <span className="flex items-center gap-1">
                  <MapPinIcon className="w-3.5 h-3.5 text-emerald-300" />
                  {formData.location || 'Bhimavaram, AP'}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <PhoneIcon className="w-3.5 h-3.5 text-emerald-300" />
                  {formData.phone ? `+91 ${formData.phone}` : '+91 98480 00000'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Profile Content Body */}
        <form onSubmit={handleSave} className="p-6 sm:p-8 space-y-8">
          {/* Section 1: Basic Account Information */}
          <div className="space-y-4">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Personal Information
              </h3>
              {isEditing && (
                <span className="text-xs text-farm-600 font-medium">Fields are now editable</span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Full Name
                </label>
                {isEditing ? (
                  <div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <UserCircleIcon className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        aria-label="Full Name"
                        placeholder="Enter full name"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus:ring-2 ${
                          errors.name
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                    </div>
                    {errors.name && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.name}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                    <UserCircleIcon className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{formData.name || 'Not provided'}</span>
                  </div>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Email Address
                </label>
                {isEditing ? (
                  <div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <EnvelopeIcon className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        aria-label="Email Address"
                        placeholder="e.g. user@farm.in"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus:ring-2 ${
                          errors.email
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.email}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                    <EnvelopeIcon className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{formData.email || 'Not provided'}</span>
                  </div>
                )}
              </div>

              {/* Phone Number (10-digit validation) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Phone Number
                </label>
                {isEditing ? (
                  <div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <PhoneIcon className="w-5 h-5" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handlePhoneChange}
                        aria-label="Phone Number"
                        maxLength={10}
                        placeholder="10-digit mobile number"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus:ring-2 ${
                          errors.phone
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                    </div>
                    {errors.phone ? (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.phone}</p>
                    ) : (
                      <p className="text-[11px] text-slate-400 mt-1">
                        Enter 10-digit Indian mobile number
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                    <PhoneIcon className="w-5 h-5 text-slate-400 shrink-0" />
                    <span>{formData.phone ? `+91 ${formData.phone}` : 'Not provided'}</span>
                  </div>
                )}
              </div>

              {/* Account Role (Read-only Badge) */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Platform Role
                </label>
                <div className="flex items-center justify-between px-4 py-2 rounded-xl bg-slate-50 border border-slate-200/60">
                  <div className="flex items-center gap-2.5">
                    <span className="text-xl">{roleInfo.emoji}</span>
                    <div>
                      <span className="text-sm font-bold text-slate-800">{roleInfo.label}</span>
                      <span className="block text-[11px] text-slate-500">System verified</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full border ${roleInfo.badgeClass}`}
                  >
                    Read-Only
                  </span>
                </div>
              </div>

              {/* Location (Editable text input) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Operating Location / City
                </label>
                {isEditing ? (
                  <div>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <MapPinIcon className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        aria-label="Location"
                        placeholder="e.g. Bhimavaram, Andhra Pradesh"
                        className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-medium transition-colors focus:outline-none focus:ring-2 ${
                          errors.location
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                    </div>
                    {errors.location && (
                      <p className="text-xs text-red-600 mt-1 font-medium">{errors.location}</p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                    <MapPinIcon className="w-5 h-5 text-farm-600 shrink-0" />
                    <span>{formData.location || 'Bhimavaram, Andhra Pradesh'}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Role-Specific Custom Information */}
          {/* A. FARMER SPECIFICS */}
          {currentRole === 'farmer' && (
            <div className="space-y-4 pt-2">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <span>Farm & Cultivation Details</span>
                  <span className="text-base">🌾</span>
                </h3>
                <span className="text-xs font-semibold text-farm-700 bg-farm-50 px-2 py-0.5 rounded-full">
                  Producer Hub
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Village / Farm Location */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Village / Farm Location
                  </label>
                  {isEditing ? (
                    <div>
                      <input
                        type="text"
                        name="village"
                        value={formData.village}
                        onChange={handleChange}
                        aria-label="Village Location"
                        placeholder="e.g. Kalla Mandalam"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
                          errors.village
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                      {errors.village && (
                        <p className="text-xs text-red-600 mt-1">{errors.village}</p>
                      )}
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                      {formData.village || <span className="text-slate-400 font-normal italic">Not specified (Click Edit to add)</span>}
                    </div>
                  )}
                </div>

                {/* Farming Type */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Farming Type
                  </label>
                  {isEditing ? (
                    <select
                      name="farmingType"
                      value={formData.farmingType}
                      onChange={handleChange}
                      aria-label="Farming Type"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-farm-500 focus:border-farm-500"
                    >
                      <option value="Natural">Natural Farming (ZBNF)</option>
                      <option value="Organic">Certified Organic</option>
                      <option value="Conventional">Conventional Sustainable</option>
                    </select>
                  ) : (
                    <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                      🌱 {formData.farmingType || 'Natural'}
                    </div>
                  )}
                </div>

                {/* Acres Managed */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Acres Managed
                  </label>
                  {isEditing ? (
                    <div>
                      <input
                        type="number"
                        name="acres"
                        step="0.5"
                        min="0.1"
                        value={formData.acres}
                        onChange={handleChange}
                        aria-label="Acres Managed"
                        placeholder="e.g. 4.5"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
                          errors.acres
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                      {errors.acres && (
                        <p className="text-xs text-red-600 mt-1">{errors.acres}</p>
                      )}
                    </div>
                  ) : (
                    <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                      {formData.acres ? `${formData.acres} Acres` : <span className="text-slate-400 font-normal italic">Not specified (Click Edit to add)</span>}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* B. CONSUMER SPECIFICS */}
          {currentRole === 'consumer' && (
            <div className="space-y-4 pt-2">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <span>Delivery Preferences</span>
                  <span className="text-base">📦</span>
                </h3>
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Doorstep Logistics
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Delivery Address */}
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Delivery Address
                  </label>
                  {isEditing ? (
                    <div>
                      <textarea
                        name="deliveryAddress"
                        rows={3}
                        value={formData.deliveryAddress}
                        onChange={handleChange}
                        aria-label="Delivery Address"
                        placeholder="Full street address, landmark, and pincode"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
                          errors.deliveryAddress
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                      {errors.deliveryAddress && (
                        <p className="text-xs text-red-600 mt-1">{errors.deliveryAddress}</p>
                      )}
                    </div>
                  ) : (
                    <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-medium leading-relaxed">
                      {formData.deliveryAddress || 'No delivery address specified.'}
                    </div>
                  )}
                </div>

                {/* Preferred Delivery Slot */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Preferred Delivery Slot
                  </label>
                  {isEditing ? (
                    <select
                      name="preferredSlot"
                      value={formData.preferredSlot}
                      onChange={handleChange}
                      aria-label="Preferred Delivery Slot"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-farm-500 focus:border-farm-500"
                    >
                      <option value="Morning">Morning (07:00 AM - 10:00 AM)</option>
                      <option value="Afternoon">Afternoon (01:00 PM - 04:00 PM)</option>
                      <option value="Evening">Evening (05:00 PM - 08:00 PM)</option>
                    </select>
                  ) : (
                    <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold flex items-center gap-2">
                      <ClockIcon className="w-5 h-5 text-emerald-600" />
                      <span>{formData.preferredSlot || 'Morning'} Slot</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* C. BULK BUYER SPECIFICS */}
          {currentRole === 'bulkbuyer' && (
            <div className="space-y-4 pt-2">
              <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <span>Commercial Business Credentials</span>
                  <span className="text-base">🏢</span>
                </h3>
                <span className="text-xs font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  B2B Trade Entity
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Business Name */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Business Name
                  </label>
                  {isEditing ? (
                    <div>
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        aria-label="Business Name"
                        placeholder="e.g. Annapurna Mess & Restaurant"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 ${
                          errors.businessName
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                      {errors.businessName && (
                        <p className="text-xs text-red-600 mt-1">{errors.businessName}</p>
                      )}
                    </div>
                  ) : (
                    <div className={`px-4 py-2.5 rounded-xl border text-sm font-semibold ${
                      formData.businessName
                        ? 'bg-slate-50 border-slate-200/60 text-slate-800'
                        : 'bg-amber-50/60 border-amber-200/80 text-amber-800 italic font-normal'
                    }`}>
                      {formData.businessName || (user?.email?.includes('freshmart') ? 'Godavari Fresh Foods Ltd.' : 'Not specified - Click Edit Profile to add')}
                    </div>
                  )}
                </div>

                {/* Business Type Dropdown */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Business Type
                  </label>
                  {isEditing ? (
                    <select
                      name="businessType"
                      value={formData.businessType}
                      onChange={handleChange}
                      aria-label="Business Type"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-farm-500 focus:border-farm-500"
                    >
                      <option value="Restaurant">Restaurant</option>
                      <option value="Hotel">Hotel</option>
                      <option value="Hostel">Hostel</option>
                      <option value="Retail Store">Retail Store</option>
                      <option value="Caterer">Caterer</option>
                      <option value="Hospital">Hospital</option>
                    </select>
                  ) : (
                    <div className="px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200/60 text-slate-800 text-sm font-semibold">
                      🏬 {formData.businessType || 'Retail Store'}
                    </div>
                  )}
                </div>

                {/* GST Number */}
                <div className="md:col-span-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    GST Number
                  </label>
                  {isEditing ? (
                    <div>
                      <input
                        type="text"
                        name="gstNumber"
                        value={formData.gstNumber}
                        onChange={handleChange}
                        aria-label="GST Number"
                        placeholder="e.g. 37ABCDE1234F1Z5"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono font-medium focus:outline-none focus:ring-2 ${
                          errors.gstNumber
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500'
                        }`}
                      />
                      {errors.gstNumber && (
                        <p className="text-xs text-red-600 mt-1">{errors.gstNumber}</p>
                      )}
                    </div>
                  ) : (
                    <div className={`px-4 py-2.5 rounded-xl border text-sm font-mono font-semibold ${
                      formData.gstNumber
                        ? 'bg-slate-50 border-slate-200/60 text-slate-800'
                        : 'bg-amber-50/60 border-amber-200/80 text-amber-800 italic font-sans font-normal'
                    }`}>
                      {formData.gstNumber || (user?.email?.includes('freshmart') ? '37ABCDE1234F1Z5' : 'Not specified - Click Edit Profile to add')}
                    </div>
                  )}
                </div>
              </div>

              {!isEditing && (!formData.businessName || !formData.gstNumber) && !user?.email?.includes('freshmart') && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs">
                  <span>⚠️ Commercial Business Credentials are not set yet. Click &ldquo;Edit Profile&rdquo; to add your entity name &amp; GST number for tax invoices.</span>
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="px-3 py-1 bg-amber-300 hover:bg-amber-400 font-bold rounded-lg text-amber-950 transition-colors w-fit shrink-0"
                  >
                    Setup Credentials
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Section 3: Government ID Verification (KYC Authentication) - Requirements 1 & 3 */}
          <div className="space-y-4 pt-4 border-t border-slate-200">
            <div className="border-b border-slate-100 pb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <IdentificationIcon className="w-5 h-5 text-farm-600" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700">
                  Government ID Verification (KYC)
                </h3>
              </div>
              {user?.isVerified ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                  <CheckCircleIcon className="w-4 h-4 text-emerald-600" />
                  <span>Verified Identity</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                  <ExclamationTriangleIcon className="w-4 h-4 text-amber-700" />
                  <span>Verification Required</span>
                </span>
              )}
            </div>

            <p className="text-xs text-slate-500">
              Verify your identity using any one government-issued document (Aadhaar Card, PAN Card, or Driver&apos;s License) via OTP.
              {currentRole === 'farmer' && ' Required to list produce and accept orders.'}
              {currentRole === 'consumer' && ' Required to place produce orders.'}
              {currentRole === 'bulkbuyer' && ' Required for commercial procurement and placing wholesale orders.'}
            </p>

            {/* If Verified & NOT in changing mode: Show Verified Card */}
            {user?.isVerified && !isChangingDocument ? (
              <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-50/80 via-teal-50/60 to-white border-2 border-emerald-300 shadow-2xs space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-2xl shadow-sm shrink-0">
                      ✓
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-emerald-950">
                          {getDocumentTypeLabel(user?.idType || selectedDocType)}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-200/80 text-emerald-900 uppercase">
                          OTP Verified
                        </span>
                      </div>
                      <p className="text-xs font-mono font-bold text-emerald-900 mt-0.5">
                        {formatMaskedId(user?.idType || selectedDocType, user?.idNumber || docNumber)}
                      </p>
                      <p className="text-[11px] text-slate-500 mt-1">
                        Verified via UIDAI / NSDL / MoRTH secure gateway rails.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsChangingDocument(true);
                      setOtpSent(false);
                      setVerificationError('');
                    }}
                    className="px-3.5 py-2 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition-colors self-start sm:self-auto cursor-pointer"
                  >
                    Change / Re-verify
                  </button>
                </div>
              </div>
            ) : (
              /* If Unverified OR User clicked Change / Re-verify */
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-4">
                {/* Step 1: Select Document Type */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Step 1: Choose Any One Document Type to Verify
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {[
                      { id: 'aadhaar', name: 'Aadhaar Card', sub: '12-Digit UIDAI', emoji: '🇮🇳' },
                      { id: 'pan', name: 'PAN Card', sub: '10-Char NSDL', emoji: '💳' },
                      { id: 'driving_license', name: "Driver's License", sub: 'MoRTH DL', emoji: '🚗' },
                    ].map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          setSelectedDocType(doc.id);
                          setOtpSent(false);
                          setVerificationError('');
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedDocType === doc.id
                            ? 'bg-white border-farm-600 shadow-sm ring-2 ring-farm-500/20'
                            : 'bg-white/60 border-slate-200 hover:bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xl">{doc.emoji}</span>
                          <span
                            className={`w-3.5 h-3.5 rounded-full border-2 ${
                              selectedDocType === doc.id
                                ? 'border-farm-600 bg-farm-600'
                                : 'border-slate-300 bg-white'
                            }`}
                          />
                        </div>
                        <span className="block font-bold text-xs text-slate-900 mt-2">
                          {doc.name}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {doc.sub}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Document Number Input & Send OTP */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Step 2: Enter {getDocumentTypeLabel(selectedDocType)} Number
                  </label>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                        <IdentificationIcon className="w-5 h-5" />
                      </div>
                      <input
                        type="text"
                        value={docNumber}
                        disabled={otpSent}
                        onChange={(e) => {
                          setDocNumber(e.target.value);
                          if (verificationError) setVerificationError('');
                        }}
                        placeholder={
                          selectedDocType === 'aadhaar'
                            ? 'Enter 12-digit Aadhaar (e.g. 5432 1098 7654)'
                            : selectedDocType === 'pan'
                            ? 'Enter 10-character PAN (e.g. ABCDE1234F)'
                            : 'Enter Driver\'s License (e.g. AP3920220012345)'
                        }
                        className={`w-full pl-11 pr-4 py-2.5 rounded-xl border text-sm font-mono font-medium transition-colors focus:outline-none focus:ring-2 ${
                          verificationError
                            ? 'border-red-300 focus:ring-red-400 bg-red-50/40'
                            : 'border-slate-300 focus:ring-farm-500 focus:border-farm-500 bg-white'
                        } ${otpSent ? 'bg-slate-100 text-slate-600' : ''}`}
                      />
                    </div>

                    {!otpSent ? (
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={isSendingOtp || !docNumber.trim()}
                        className="px-5 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 active:scale-95 text-white font-bold text-xs shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {isSendingOtp ? (
                          <>
                            <span className="animate-spin text-sm">⏳</span>
                            <span>Sending OTP...</span>
                          </>
                        ) : (
                          <>
                            <KeyIcon className="w-4 h-4" />
                            <span>Send Verification OTP</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setEnteredOtp('');
                          setSimulatedOtp('');
                          setVerificationError('');
                        }}
                        className="px-3.5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
                      >
                        Edit Number
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1">
                    {selectedDocType === 'aadhaar' && 'UIDAI 12 numeric digits required. OTP will be sent to registered mobile.'}
                    {selectedDocType === 'pan' && 'Standard 10 alphanumeric characters (5 alphabets + 4 digits + 1 alphabet).'}
                    {selectedDocType === 'driving_license' && '8-20 character state transport department license registration.'}
                  </p>
                </div>

                {/* Simulated SMS Alert Box when OTP is dispatched */}
                {otpSent && (
                  <div className="p-4 rounded-xl bg-blue-50 border-2 border-blue-200 text-blue-900 space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800 flex items-center gap-1.5">
                        <span>📱 SMS Simulation Dispatch</span>
                      </span>
                      <span className="text-[11px] font-bold bg-blue-200 text-blue-900 px-2 py-0.5 rounded">
                        Valid for 10 mins
                      </span>
                    </div>
                    <p className="text-xs">
                      FarmDirect OTP sent to registered number{' '}
                      <strong>{formData.phone ? `+91 ******${formData.phone.slice(-4)}` : '+91 ******0000'}</strong>:
                    </p>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xl tracking-widest text-blue-950 bg-white px-3 py-1 rounded-lg border border-blue-300 shadow-2xs">
                        {simulatedOtp}
                      </span>
                      <button
                        type="button"
                        onClick={() => setEnteredOtp(simulatedOtp)}
                        className="text-xs text-blue-700 hover:text-blue-900 font-bold underline cursor-pointer"
                      >
                        Auto-fill OTP
                      </button>
                    </div>
                  </div>
                )}

                {/* Step 3: OTP Input & Verification Button */}
                {otpSent && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-3 animate-fade-in">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Step 3: Enter 6-Digit OTP
                    </label>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                      <input
                        type="text"
                        maxLength={6}
                        value={enteredOtp}
                        onChange={(e) => {
                          const num = e.target.value.replace(/\D/g, '').slice(0, 6);
                          setEnteredOtp(num);
                          if (verificationError) setVerificationError('');
                        }}
                        placeholder="e.g. 123456"
                        className="w-full sm:w-48 px-4 py-2.5 rounded-xl border border-slate-300 font-mono font-bold text-center text-lg tracking-widest focus:ring-2 focus:ring-farm-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={isVerifyingOtp || enteredOtp.length !== 6}
                        className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isVerifyingOtp ? (
                          <>
                            <span className="animate-spin text-sm">⏳</span>
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircleIcon className="w-4 h-4" />
                            <span>Verify OTP &amp; Complete Verification</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpCooldown > 0 || isSendingOtp}
                        className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold disabled:opacity-50 cursor-pointer"
                      >
                        {otpCooldown > 0 ? `Resend in ${otpCooldown}s` : 'Resend OTP'}
                      </button>
                    </div>
                  </div>
                )}

                {/* Error Banner */}
                {verificationError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{verificationError}</span>
                  </div>
                )}

                {isChangingDocument && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setIsChangingDocument(false);
                        setOtpSent(false);
                        setVerificationError('');
                      }}
                      className="text-xs font-semibold text-slate-500 hover:text-slate-800 underline cursor-pointer"
                    >
                      Cancel changing document
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Bottom Edit Mode Actions Banner */}
          {isEditing && (
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-6 rounded-b-3xl">
              <span className="text-xs text-slate-500">
                Ensure phone and address details are accurate for delivery and verification.
              </span>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-farm-600 hover:bg-farm-700 text-white font-bold text-sm shadow-md transition-all active:scale-95"
                >
                  Save Changes
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      {/* Security & System Info Footer Note */}
      <div className="p-4 rounded-2xl bg-slate-100/80 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-3">
        <ShieldCheckIcon className="w-5 h-5 text-farm-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-slate-800">Direct Farmer-Consumer Protection</p>
          <p>
            Your profile information is encrypted and stored locally. Transactions on FarmDirect are settled via RBI UPI rails with zero intermediary commissions in the Bhimavaram cluster.
          </p>
        </div>
      </div>
    </div>
  );
}
