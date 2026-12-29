const deliveryService = require('../services/deliveryService');
const { sendSuccess } = require('../utils/response');

class DeliveryController {
  async calculateDelivery(req, res, next) {
    try {
      const { items, deliveryLocation, latitude, longitude } = req.body;
      const summary = await deliveryService.calculateCartSummary({
        items: items || [],
        deliveryLocation: deliveryLocation || 'Bhimavaram',
        latitude: latitude !== undefined ? latitude : null,
        longitude: longitude !== undefined ? longitude : null
      });

      return sendSuccess(res, {
        statusCode: 200,
        message: 'Delivery calculation completed',
        data: summary
      });
    } catch (error) {
      next(error);
    }
  }

  async getFactoryInfo(req, res, next) {
    try {
      const factory = deliveryService.getFactoryLocation();
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Factory and dispatch hub details retrieved',
        data: factory
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DeliveryController();
