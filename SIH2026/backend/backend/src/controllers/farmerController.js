const farmerService = require('../services/farmerService');
const { sendSuccess } = require('../utils/response');

class FarmerController {
  async getFarmers(req, res, next) {
    try {
      const farmers = await farmerService.getAllFarmers();
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Farmers retrieved successfully',
        data: farmers
      });
    } catch (error) {
      next(error);
    }
  }

  async getFarmerById(req, res, next) {
    try {
      const farmer = await farmerService.getFarmerById(req.params.id);
      if (!farmer) {
        return res.status(404).json({ success: false, message: 'Farmer not found' });
      }
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Farmer profile retrieved successfully',
        data: farmer
      });
    } catch (error) {
      next(error);
    }
  }

  async createFarmer(req, res, next) {
    try {
      const farmer = await farmerService.createFarmerProfile(req.body);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Farmer profile created successfully',
        data: farmer
      });
    } catch (error) {
      next(error);
    }
  }

  async updateFarmer(req, res, next) {
    try {
      const updated = await farmerService.updateFarmerProfile(req.params.id, req.body);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Farmer profile updated successfully',
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new FarmerController();
