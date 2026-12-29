const { Router } = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const {
  registerValidator,
  loginValidator,
  refreshTokenValidator
} = require('../validators/authValidator');

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register new user account
 * @access  Public
 */
router.post(
  '/register',
  registerValidator,
  validateRequest,
  (req, res, next) => authController.register(req, res, next)
);

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & return JWT tokens
 * @access  Public
 */
router.post(
  '/login',
  loginValidator,
  validateRequest,
  (req, res, next) => authController.login(req, res, next)
);

/**
 * @route   GET /api/auth/me
 * @desc    Get authenticated user's details
 * @access  Private (Bearer token)
 */
router.get(
  '/me',
  authenticate,
  (req, res, next) => authController.getMe(req, res, next)
);

/**
 * @route   POST /api/auth/refresh
 * @desc    Renew access token using refresh token
 * @access  Public (Requires valid refresh token)
 */
router.post(
  '/refresh',
  refreshTokenValidator,
  validateRequest,
  (req, res, next) => authController.refreshToken(req, res, next)
);

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Generate password reset token
 * @access  Public
 */
router.post(
  '/forgot-password',
  (req, res, next) => authController.forgotPassword(req, res, next)
);

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using reset token
 * @access  Public
 */
router.post(
  '/reset-password',
  (req, res, next) => authController.resetPassword(req, res, next)
);

/**
 * @route   POST /api/auth/send-verification-otp
 * @desc    Send OTP for KYC ID Verification (Aadhaar / PAN / Driver's License)
 * @access  Public / Optional Auth
 */
router.post(
  '/send-verification-otp',
  (req, res, next) => authController.sendVerificationOtp(req, res, next)
);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP for KYC ID Verification
 * @access  Public / Optional Auth
 */
router.post(
  '/verify-otp',
  (req, res, next) => authController.verifyOtp(req, res, next)
);

/**
 * @route   PUT /api/auth/profile
 * @desc    Update full profile details
 * @access  Private / Authenticated
 */
router.put(
  '/profile',
  (req, res, next) => authController.updateProfile(req, res, next)
);

module.exports = router;
