import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { login as apiLogin, forgotPassword as apiForgotPassword, resetPassword as apiResetPassword } from '../../services/api';

/**
 * FarmDirect Marketplace - Login Page
 * Demo location: Bhimavaram, West Godavari District, Andhra Pradesh
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login: authLogin } = useAuth();

  // Form input state
  const [email, setEmail] = useState(location.state?.registeredEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Status and feedback state
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState(location.state?.message || '');
  const [fieldErrors, setFieldErrors] = useState({});

  // Forgot password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStep, setForgotStep] = useState(1); // 1: enter email, 2: enter reset token + new password
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  // Pre-configured Demo Accounts for testing and evaluation
  const demoAccounts = [
    {
      role: 'farmer',
      label: 'Farmer',
      email: 'ravi@farm.in',
      password: 'demo123',
      badge: '👨‍🌾 Bhimavaram',
      accent: 'hover:border-farm-400 hover:bg-farm-50 text-farm-800',
    },
    {
      role: 'consumer',
      label: 'Consumer',
      email: 'priya@farm.in',
      password: 'demo123',
      badge: '🛒 Household',
      accent: 'hover:border-emerald-400 hover:bg-emerald-50 text-emerald-800',
    },
    {
      role: 'bulkbuyer',
      label: 'Bulk Buyer',
      email: 'freshmart@farm.in',
      password: 'demo123',
      badge: '🏪 FreshMart',
      accent: 'hover:border-amber-400 hover:bg-amber-50 text-amber-800',
    },
    {
      role: 'admin',
      label: 'Admin',
      email: 'admin@farm.in',
      password: 'demo123',
      badge: '🛡️ Hub Operations',
      accent: 'hover:border-purple-400 hover:bg-purple-50 text-purple-800',
    },
    {
      role: 'facilitator',
      label: 'Facilitator',
      email: 'officer@farm.in',
      password: 'demo123',
      badge: '📋 Field Officer',
      accent: 'hover:border-blue-400 hover:bg-blue-50 text-blue-800',
    },
  ];

  // Autofill handler for quick demo testing
  const handleSelectDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({});
    setErrorMessage('');
    setInfoMessage(`Autofilled ${account.label} credentials (${account.email})`);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!password) {
      errors.password = 'Password is required';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Call API login service
      const res = await apiLogin(email, password);

      if (res && res.success && res.data) {
        // Update user context
        authLogin(res.data);

        // Role-based routing redirection
        const userRole = (res.data.role || '').toLowerCase();
        switch (userRole) {
          case 'farmer':
            navigate('/farmer/dashboard');
            break;
          case 'consumer':
            navigate('/home');
            break;
          case 'bulkbuyer':
          case 'bulk_buyer':
          case 'bulk':
            navigate('/bulk/dashboard');
            break;
          case 'admin':
            navigate('/admin/dashboard');
            break;
          case 'facilitator':
            navigate('/facilitator/dashboard');
            break;
          default:
            navigate('/home');
            break;
        }
      } else {
        setErrorMessage(res?.error || 'Invalid credentials. Please verify your email and password.');
      }
    } catch (err) {
      setErrorMessage(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Forgot Password Handlers
  const handleOpenForgotModal = () => {
    setForgotEmail(email || '');
    setForgotStep(1);
    setResetToken('');
    setNewPassword('');
    setConfirmNewPassword('');
    setForgotError('');
    setForgotMessage('');
    setShowForgotModal(true);
  };

  const handleRequestReset = async (e) => {
    e?.preventDefault();
    if (!forgotEmail || !forgotEmail.includes('@')) {
      setForgotError('Please enter a valid email address.');
      return;
    }

    setForgotLoading(true);
    setForgotError('');
    setForgotMessage('');

    try {
      const res = await apiForgotPassword(forgotEmail.trim());
      if (res.success) {
        setForgotMessage(res.data?.message || 'Password reset email sent successfully! Please check your inbox.');
        if (res.data?.resetToken) {
          setResetToken(res.data.resetToken);
        }
        // Advance to step 2
        setForgotStep(2);
      } else {
        setForgotError(res.error || 'Failed to dispatch reset email. Please try again.');
      }
    } catch (err) {
      setForgotError(err.message || 'An error occurred while requesting password reset.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleConfirmReset = async (e) => {
    e?.preventDefault();
    if (!resetToken) {
      setForgotError('Password reset token is required.');
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setForgotError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setForgotError('Passwords do not match. Please re-enter.');
      return;
    }

    setForgotLoading(true);
    setForgotError('');
    setForgotMessage('');

    try {
      const res = await apiResetPassword(resetToken.trim(), newPassword);
      if (res.success) {
        setInfoMessage('Password reset successful! Please log in with your new password.');
        setShowForgotModal(false);
        setPassword(newPassword);
        setEmail(forgotEmail);
      } else {
        setForgotError(res.error || 'Failed to reset password. The link or token may have expired.');
      }
    } catch (err) {
      setForgotError(err.message || 'An error occurred while resetting password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-farm-50/60 via-slate-50 to-white selection:bg-farm-200 selection:text-farm-900">
      
      {/* Toast Alert Notification Popup */}
      {(errorMessage || infoMessage) && (
        <div className="fixed top-20 right-4 z-50 max-w-md w-full animate-slide-up px-2">
          {errorMessage ? (
            <div
              role="alert"
              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-red-200 bg-red-50 text-red-900 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl" aria-hidden="true">⚠️</span>
                <div className="text-sm font-semibold">{errorMessage}</div>
              </div>
              <button
                type="button"
                onClick={() => setErrorMessage('')}
                className="text-red-500 hover:text-red-700 font-bold text-base leading-none"
                aria-label="Dismiss alert"
              >
                ✕
              </button>
            </div>
          ) : (
            <div
              role="status"
              className="flex items-start justify-between gap-3 p-4 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-900 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl" aria-hidden="true">🌿</span>
                <div className="text-sm font-semibold">{infoMessage}</div>
              </div>
              <button
                type="button"
                onClick={() => setInfoMessage('')}
                className="text-emerald-500 hover:text-emerald-700 font-bold text-base leading-none"
                aria-label="Dismiss notice"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}

      <div className="w-full max-w-md space-y-6">
        
        {/* Main Login Card */}
        <div className="bg-white rounded-3xl p-8 sm:p-10 shadow-xl shadow-slate-200/60 border border-slate-200/90 animate-fade-in">
          
          {/* Farm Branding & Header */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 mb-3 group focus:outline-none">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-farm-600 to-emerald-400 flex items-center justify-center text-white text-2xl shadow-md shadow-farm-600/20 group-hover:scale-105 transition-transform">
                🌿
              </div>
            </Link>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Welcome Back to FarmDirect 🌿
            </h1>
            
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Bhimavaram & West Godavari Direct Agricultural Network
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            
            {/* Email field */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  disabled={loading}
                  placeholder="e.g. ravi@farm.in"
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.email
                      ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                  }`}
                  aria-invalid={!!fieldErrors.email}
                  aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                />
              </div>
              {fieldErrors.email && (
                <p id="email-error" className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* Password field */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider"
                >
                  Password
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleOpenForgotModal}
                    className="text-xs font-medium text-farm-600 hover:text-farm-700 transition-colors focus:outline-none cursor-pointer"
                  >
                    Forgot password?
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="text-xs font-semibold text-farm-700 hover:text-farm-800 transition-colors focus:outline-none"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>
              
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  disabled={loading}
                  placeholder="Enter your password"
                  className={`w-full px-4 py-3 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    fieldErrors.password
                      ? 'border-red-300 bg-red-50/30 focus:border-red-500 focus:ring-red-200'
                      : 'border-slate-300 bg-white hover:border-slate-400 focus:border-farm-500 focus:ring-farm-200'
                  }`}
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? 'password-error' : undefined}
                />
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="mt-1.5 text-xs font-semibold text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {/* Primary Submit Button */}
            <div className="pt-2">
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
                    <span>Authenticating...</span>
                  </span>
                ) : (
                  <span>Log In</span>
                )}
              </button>
            </div>
          </form>

          {/* Registration Link */}
          <div className="mt-6 text-center pt-5 border-t border-slate-100">
            <p className="text-xs sm:text-sm text-slate-600">
              Don't have an account?{' '}
              <Link
                to="/auth/register"
                className="font-bold text-farm-700 hover:text-farm-800 underline underline-offset-2 transition-colors"
              >
                Create Account
              </Link>
            </p>
          </div>
        </div>

        {/* Demo Credentials Helper Box */}
        <div className="bg-white/90 backdrop-blur rounded-2xl p-5 border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚡</span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Demo Accounts
              </span>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              Click to autofill
            </span>
          </div>

          <div className="space-y-2">
            {demoAccounts.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleSelectDemo(acc)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border border-slate-200 bg-slate-50/60 transition-all text-left group ${acc.accent}`}
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-slate-800">
                    {acc.label}:
                  </span>
                  <code className="text-[11px] font-mono text-slate-600 group-hover:text-slate-900 font-medium">
                    {acc.email}
                  </code>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-400">
                    /{acc.password}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600 group-hover:border-farm-300">
                    {acc.badge}
                  </span>
                </div>
              </button>
            ))}
          </div>

          <p className="mt-3 text-[11px] text-center text-slate-400">
            Password for all demo accounts: <code className="font-mono font-bold text-slate-600">demo123</code>
          </p>
        </div>

      </div>

      {/* Forgot Password Modal Dialog */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="forgot-password-title"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-farm-100 text-farm-700 flex items-center justify-center font-bold text-lg">
                  🔑
                </div>
                <div>
                  <h3 id="forgot-password-title" className="text-base font-bold text-slate-900">
                    {forgotStep === 1 ? 'Reset Your Password' : 'Enter New Password'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {forgotStep === 1
                      ? 'We will send a password reset token to your email'
                      : 'Create a secure new password for your account'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {/* Error & Success Messages */}
            {forgotError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start gap-2">
                <span className="shrink-0">⚠️</span>
                <span>{forgotError}</span>
              </div>
            )}
            {forgotMessage && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2">
                <span className="shrink-0">✅</span>
                <span>{forgotMessage}</span>
              </div>
            )}

            {/* Step 1: Request Reset Token via Email */}
            {forgotStep === 1 && (
              <form onSubmit={handleRequestReset} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="forgot-email" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Account Email Address
                  </label>
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="Enter your registered email (e.g. ravi@farm.in)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-farm-400 focus:border-farm-500"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    A password reset link and token will be dispatched to this email address.
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-farm-600 hover:bg-farm-700 rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Reset Email ✉️'}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Enter Reset Token & New Password */}
            {forgotStep === 2 && (
              <form onSubmit={handleConfirmReset} className="mt-4 space-y-3.5">
                <div>
                  <label htmlFor="reset-token" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Reset Token / Code
                  </label>
                  <input
                    id="reset-token"
                    type="text"
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    placeholder="Paste reset token from email"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 font-mono text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-farm-400 focus:border-farm-500"
                  />
                  <p className="mt-1 text-[11px] text-emerald-700 font-medium">
                    ✓ Reset token autofilled from your request.
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label htmlFor="new-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                      New Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="text-xs text-farm-700 hover:underline"
                    >
                      {showNewPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  <input
                    id="new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-farm-400 focus:border-farm-500"
                  />
                </div>

                <div>
                  <label htmlFor="confirm-new-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Confirm New Password
                  </label>
                  <input
                    id="confirm-new-password"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-farm-400 focus:border-farm-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="text-xs font-semibold text-slate-500 hover:text-slate-700"
                  >
                    ← Back to Email
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(false)}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="px-4 py-2 text-xs font-bold text-white bg-farm-600 hover:bg-farm-700 rounded-xl shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                    >
                      {forgotLoading ? 'Updating...' : 'Set New Password 🔐'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
