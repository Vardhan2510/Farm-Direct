const matchingService = require('../services/matchingService');
const { sendSuccess } = require('../utils/response');

class MatchingController {
  async getMatches(req, res, next) {
    try {
      const { crop, quantity, maxPrice, location, minScore } = req.query;
      const matches = await matchingService.findMatches({
        crop,
        quantity,
        maxPrice,
        location,
        minMatchScore: minScore ? Number(minScore) : 20
      });

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Farmer matches calculated successfully',
        data: matches
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new MatchingController();
