const reviewService = require('../services/reviewService');
const { sendSuccess } = require('../utils/response');

class ReviewController {
  async getReviews(req, res, next) {
    try {
      const reviews = await reviewService.getFarmerReviews(req.query.farmerId);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Reviews retrieved successfully',
        data: reviews
      });
    } catch (error) {
      next(error);
    }
  }

  async createReview(req, res, next) {
    try {
      const review = await reviewService.createReview(req.body, req.user);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Review submitted successfully',
        data: review
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ReviewController();
