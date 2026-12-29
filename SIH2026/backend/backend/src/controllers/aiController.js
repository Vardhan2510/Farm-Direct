const aiService = require('../services/aiService');
const { sendSuccess } = require('../utils/response');

class AIController {
  async predictFairPrice(req, res, next) {
    try {
      const prediction = aiService.predictFairPrice(req.body);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Fair price prediction computed successfully',
        data: prediction
      });
    } catch (error) {
      next(error);
    }
  }

  async forecastDemand(req, res, next) {
    try {
      const forecast = aiService.forecastDemand(req.query);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Demand forecast generated successfully',
        data: forecast
      });
    } catch (error) {
      next(error);
    }
  }

  async analyzeQuality(req, res, next) {
    try {
      const analysis = aiService.analyzeQuality(req.body);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Crop quality assessment completed',
        data: analysis
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new AIController();
