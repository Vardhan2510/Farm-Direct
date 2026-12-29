const orderService = require('../services/orderService');
const { sendSuccess } = require('../utils/response');

class OrderController {
  async getOrders(req, res, next) {
    try {
      const filters = {};
      if (req.query.farmerId) filters.farmerId = req.query.farmerId;
      if (req.query.userId) filters.userId = req.query.userId;
      if (req.query.buyerPhone) filters.buyerPhone = req.query.buyerPhone;
      if (req.query.type) filters.type = req.query.type;
      const orders = await orderService.getAllOrders(filters);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Orders retrieved successfully',
        data: orders
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderById(req, res, next) {
    try {
      const { id } = req.params;
      const order = await orderService.getOrderById(id);
      if (!order) {
        return res.status(404).json({ success: false, message: `Order #${id} not found` });
      }
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Order retrieved successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async createOrder(req, res, next) {
    try {
      const order = await orderService.createOrder(req.body, req.user);
      return sendSuccess(res, {
        statusCode: 201,
        message: 'Order created successfully',
        data: order
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req, res, next) {
    try {
      const { id } = req.params;
      const { status, paymentStatus } = req.body;
      const updated = await orderService.updateOrderStatus(id, status, paymentStatus, req.user);
      return sendSuccess(res, {
        statusCode: 200,
        message: `Order status updated to ${status}`,
        data: updated
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new OrderController();
