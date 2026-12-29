const authService = require('../services/authService');
const { sendSuccess } = require('../utils/response');

/**
 * Authentication Controller
 * Pure request/response orchestration layer. Calls authService for business logic.
 */
class AuthController {
  /**
   * POST /api/auth/register
   * Register a new user
   */
  async register(req, res, next) {
    try {
      const { name, email, password, role, phone, location, acres } = req.body;
      const result = await authService.registerUser({ name, email, password, role, phone, location, acres });

      return sendSuccess(res, {
        statusCode: 201,
        message: 'User registered successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/login
   * Authenticate user and issue tokens
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const result = await authService.loginUser({ email, password });

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/auth/me
   * Get current authenticated user profile
   */
  async getMe(req, res, next) {
    try {
      const user = await authService.getCurrentUser(req.user.id);

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Current user profile retrieved successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/refresh
   * Refresh expired access token using valid refresh token
   */
  async refreshToken(req, res, next) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refreshAccessToken(refreshToken);

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Token refreshed successfully',
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/forgot-password
   */
  async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const result = await authService.forgotPassword(email);
      return sendSuccess(res, {
        statusCode: 200,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/reset-password
   */
  async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;
      const result = await authService.resetPassword({ token, newPassword });
      return sendSuccess(res, {
        statusCode: 200,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/send-verification-otp
   * Send OTP for Aadhaar, PAN, or DL
   */
  async sendVerificationOtp(req, res, next) {
    try {
      const docType = req.body.docType || req.body.idType;
      const docNumber = req.body.docNumber || req.body.idNumber;
      const phone = req.body.phone;
      const userId = req.user ? req.user.id : (req.body.userId || null);
      const email = req.user ? req.user.email : (req.body.email || null);
      const result = await authService.sendVerificationOtp({ userId, email, phone, docType, docNumber });
      return sendSuccess(res, {
        statusCode: 200,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/auth/verify-otp
   * Verify OTP and complete identity verification
   */
  async verifyOtp(req, res, next) {
    try {
      const docType = req.body.docType || req.body.idType;
      const docNumber = req.body.docNumber || req.body.idNumber;
      const otp = req.body.otp;
      const userId = req.user ? req.user.id : (req.body.userId || null);
      const email = req.user ? req.user.email : (req.body.email || null);
      const phone = req.body.phone || (req.user ? req.user.phone : null);
      const result = await authService.verifyOtp({ userId, email, phone, docType, docNumber, otp });
      return sendSuccess(res, {
        statusCode: 200,
        message: result.message,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PUT /api/auth/profile
   * Update full user profile
   */
  async updateProfile(req, res, next) {
    try {
      const userId = req.user ? req.user.id : (req.body.userId || req.body.id);
      if (!userId) {
        return res.status(401).json({ success: false, message: 'Authentication required' });
      }
      const updatedUser = await authService.updateProfile(userId, req.body);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Profile updated successfully',
        data: { user: updatedUser }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AuthController();
