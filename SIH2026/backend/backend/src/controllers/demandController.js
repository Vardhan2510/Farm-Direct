const demandService = require('../services/demandService');
const { sendSuccess } = require('../utils/response');

class DemandController {
  async getDemands(req, res, next) {
    try {
      const filters = {};
      if (req.query.userId) filters.userId = req.query.userId;
      if (req.query.status) filters.status = req.query.status;
      const demands = await demandService.getAllDemands(filters);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Demands retrieved successfully',
        data: demands
      });
    } catch (error) {
      next(error);
    }
  }

  async getDemandById(req, res, next) {
    try {
      const demand = await demandService.getDemandById(req.params.id);
      if (!demand) {
        return res.status(404).json({ success: false, message: 'Demand not found' });
      }
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Demand retrieved successfully',
        data: demand
      });
    } catch (error) {
      next(error);
    }
  }

  async createDemand(req, res, next) {
    try {
      const demand = await demandService.createDemand(req.body, req.user);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Demand created successfully',
        data: demand
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DemandController();
