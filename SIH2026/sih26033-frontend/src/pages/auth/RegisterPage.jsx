import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api, { register as apiRegister } from '../../services/api';

/**
 * FarmDirect Marketplace - Register Page
 * Demo location: Bhimavaram, West Godavari District, Andhra Pradesh
 */
export default function RegisterPage() {
  const navigate = useNavigate();
  const routerLocation = useLocation();

  // Read preselected role from query params e.g. /auth/register?role=farmer
  const queryRole = new URLSearchParams(routerLocation.search).get('role');
  const initialRole = ['farmer', 'consumer', 'bulkbuyer'].includes(queryRole?.toLowerCase())
    ? queryRole.toLowerCase()
    : 'consumer';

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState(initialRole);
  const [village, setVillage] = useState('');
  const [acres, setAcres] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Interaction and feedback states
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const roleOptions = [
    {
      id: 'farmer',
      title: 'Farmer 👨‍🌾',
      desc: 'List harvests, get mandi forecasts & direct payments',
      badge: 'Cultivator',
      accent: 'peer-checked:border-farm-600 peer-checked:bg-farm-50/80 peer-checked:ring-1 peer-checked:ring-farm-500',
    },
    {
      id: 'consumer',
      title: 'Consumer 🛒',
      desc: 'Order 24hr fresh produce straight to your doorstep',
      badge: 'Household',
      accent: 'peer-checked:border-emerald-600 peer-checked:bg-emerald-50/80 peer-checked:ring-1 peer-checked:ring-emerald-500',
    },
    {
      id: 'bulkbuyer',
      title: 'Bulk Buyer 🏪',
      desc: 'Procure high-volume produce for restaurants & messes',
      badge: 'Commercial',
      accent: 'peer-checked:border-amber-600 peer-checked:bg-amber-50/80 peer-checked:ring-1 peer-checked:ring-amber-500',
    },
  ];

  const validateForm = () => {
    const errors = {};

    // Name validation
    if (!name.trim()) {
      errors.name = 'Full name is required';
    }

    // Email validation
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    // Phone validation: 10 digits
    const cleanPhone = phone.replace(/\D/g, '');
    if (!cleanPhone) {
      errors.phone = 'Phone number is required';
    } else if (cleanPhone.length !== 10) {
      errors.phone = 'Phone number must be exactly 10 digits';
    }

    // Location validation for all roles
    if (!village.trim()) {
      errors.village = 'Area / Village / City location is required';
    }

    // Password validation
    if (!password) {
      errors.password = 'Password is required';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    // Confirm password matching
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirm your password';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        role,
        location: village.trim(),
        acres: role === 'farmer' && acres.trim() ? acres.trim() : undefined,
      };

      // Call API register function
      const registerFn = api.register || apiRegister;
      const res = await registerFn(userData);

      if (res && res.success) {
        // Redirect to login page with success notification
        navigate('/auth/login', {
          state: {
            registeredEmail: email.trim().toLowerCase(),
            message: `Account created successfully for ${name}! Please sign in with your credentials.`,
          },
        });
      } else {
        setErrorMessage(res?.error || 'Registration failed. Please try again.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred during registration.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-farm-50/60 via-slate-50 to-white selection:bg-farm-200 selection:text-farm-900">
      
      {/* Toast Alert Notification Popup */}
      {errorMessage && (
        <div className="fixed top-20 right-4 z-50 max-w-md w-full animate-slide-up px-2">
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-900 shadow-xl"
          >
            <div className="flex items-start gap-3">
              <span className="text-xl" aria-hidden="true">⚠️</span>
              <div className="text-sm font-semibold">
                <p>{errorMessage}</p>
                {errorMessage.toLowerCase().includes('already registered') && (
                  <Link
                    to="/auth/login"
                    state={{ registeredEmail: email.trim().toLowerCase() }}
                    className="inline-block mt-2 text-xs font-bold text-farm-700 hover:text-farm-800 underline"
                  >
                    👉 Click here to Log In with your password
                  </Link>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage('')}
              className="text-red-500 hover:text-red-700 font-bold text-base leading-none cursor-pointer"
              aria-label="Dismiss alert"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <div className="w-full max-w-xl space-y-6">
        
        {/* Main Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-200/90 animate-fade-in">
          
          {/* Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-3 group focus:outline-none">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-farm-600 to-emerald-400 flex items-center justify-center text-white text-2xl shadow-md shadow-farm-600/20 group-hover:scale-105 transition-transform">
                🌿
              </div>
            </Link>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Join FarmDirect 🌿
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Create an account for direct agricultural trade in Bhimavaram & Godavari delta
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            
            {/* ROLE SELECTOR (Large interactive cards) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                I am registering as:
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {roleOptions.map((opt) => (
                  <label
                    key={opt.id}
                    className="relative flex flex-col justify-between p-3.5 rounded-2xl border-2 cursor-pointer transition-all duration-150 group"
                    style={{
                      borderColor: role === opt.id ? '#16a34a' : '#e2e8f0',
                      backgroundColor: role === opt.id ? '#f0fdf4' : '#ffffff',
                    }}
                  >
                    <input
                      type="radio"
                      name="userRole"
                      value={opt.id}
                      checked={role === opt.id}
                      onChange={() => setRole(opt.id)}
                      className="sr-only"
                    />
                    
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-slate-900">
                          {opt.title}
                        </span>
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                            role === opt.id
                              ? 'border-farm-600 bg-farm-600'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {role === opt.id && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 leading-tight">
                        {opt.desc}
                      </p>
                    </div>

                    <div className="mt-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-farm-700 bg-farm-100 px-2 py-0.5 rounded">
                        {opt.badge}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* FULL NAME */}
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                }}
                disabled={loading}
                placeholder="e.g. Ramesh Varma"
                className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.name
                    ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                    : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                }`}
                aria-invalid={!!fieldErrors.name}
              />
              {fieldErrors.name && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.name}
                </p>
              )}
            </div>

            {/* EMAIL AND PHONE (2-column on desktop) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  disabled={loading}
                  placeholder="name@domain.com"
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.email
                      ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                  }`}
                  aria-invalid={!!fieldErrors.email}
                />
                {fieldErrors.email && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    {fieldErrors.email}
                  </p>
                )}
              </div>

              {/* Phone (10 digits) */}
              <div>
                <label
                  htmlFor="register-phone"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Phone Number (10 digits)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs font-bold text-slate-400">
                    +91
                  </div>
                  <input
                    id="register-phone"
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      // Allow only numbers
                      const val = e.target.value.replace(/\D/g, '');
                      setPhone(val);
                      if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                    }}
                    disabled={loading}
                    placeholder="9848012345"
                    className={`w-full pl-12 pr-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                      fieldErrors.phone
                        ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                        : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                    }`}
                    aria-invalid={!!fieldErrors.phone}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    {fieldErrors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* AREA / VILLAGE / CITY LOCATION (For all roles) */}
            <div className="p-4 rounded-2xl bg-farm-50/70 border border-farm-200 animate-slide-up">
              <label
                htmlFor="register-village"
                className="block text-xs font-bold text-farm-900 uppercase tracking-wider mb-1.5"
              >
                {role === 'farmer'
                  ? '🌾 Farm / Village / Mandal Location'
                  : role === 'bulkbuyer'
                  ? '🏢 Business / Restaurant / Delivery Location'
                  : '📍 Area / Locality / City (e.g. Bhimavaram, Palakollu, Undi)'}
              </label>
              <input
                id="register-village"
                type="text"
                value={village}
                onChange={(e) => {
                  setVillage(e.target.value);
                  if (fieldErrors.village) setFieldErrors((p) => ({ ...p, village: '' }));
                }}
                disabled={loading}
                placeholder={
                  role === 'farmer'
                    ? 'e.g. Gollavanithippa, Palakollu, Bhimavaram'
                    : role === 'bulkbuyer'
                    ? 'e.g. Main Bazaar, Tadepalligudem'
                    : 'e.g. J.P. Road, Someswara Temple Area, Bhimavaram'
                }
                className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.village
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-200'
                    : 'border-farm-300 hover:border-farm-400 focus:border-farm-600 focus:ring-farm-200'
                }`}
                aria-invalid={!!fieldErrors.village}
              />
              <p className="mt-1.5 text-[11px] text-farm-700">
                {role === 'farmer'
                  ? 'Used to connect you with nearby collection hubs and reduce delivery transit.'
                  : 'Used to display nearby farm produce and calculate pooled 1km delivery clusters.'}
              </p>
              {fieldErrors.village && (
                <p className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.village}
                </p>
              )}
            </div>

            {/* FARMER-SPECIFIC: ACRES MANAGED */}
            {role === 'farmer' && (
              <div>
                <label
                  htmlFor="register-acres"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Acres Managed (భూమి విస్తీర్ణం - ఎకరాలు)
                </label>
                <input
                  id="register-acres"
                  type="number"
                  step="0.5"
                  min="0.1"
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  disabled={loading}
                  placeholder="e.g. 2.5 (Enter your actual farm size)"
                  className="w-full px-4 py-3 rounded-xl border border-farm-300 hover:border-farm-400 focus:border-farm-600 focus:ring-2 focus:ring-farm-200 text-sm text-slate-900 placeholder:text-slate-400 bg-white focus:outline-none transition-all"
                />
                <p className="mt-1.5 text-[11px] text-farm-700">
                  Enter your cultivated land size. This will appear on your farm profile and match bulk harvest capacity.
                </p>
              </div>
            )}

            {/* PASSWORD AND CONFIRM PASSWORD */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="register-password"
                    className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="text-xs font-semibold text-farm-700 hover:text-farm-800"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  disabled={loading}
                  placeholder="Min. 6 characters"
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password
                      ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                  }`}
                  aria-invalid={!!fieldErrors.password}
                />
                {fieldErrors.password && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
                >
                  Confirm Password
                </label>
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: '' }));
                  }}
                  disabled={loading}
                  placeholder="Re-enter password"
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.confirmPassword
                      ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                  }`}
                  aria-invalid={!!fieldErrors.confirmPassword}
                />
                {fieldErrors.confirmPassword && (
                  <p className="mt-1.5 text-xs font-semibold text-red-600">
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className="w-full relative flex items-center justify-center px-6 py-3.5 text-sm font-bold text-white bg-farm-600 hover:bg-farm-700 active:bg-farm-800 rounded-xl shadow-md shadow-farm-600/30 transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-farm-500 focus-visible:ring-offset-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg
                      className="animate-spin h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    <span>Creating Account...</span>
                  </span>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </div>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center pt-5 border-t border-slate-100">
            <p className="text-xs sm:text-sm text-slate-600">
              Already have an account?{' '}
              <Link
                to="/auth/login"
                className="font-bold text-farm-700 hover:text-farm-800 underline underline-offset-2 transition-colors"
              >
                Log In
              </Link>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
