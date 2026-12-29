const notificationService = require('../services/notificationService');
const { sendSuccess } = require('../utils/response');

class NotificationController {
  async getNotifications(req, res, next) {
    try {
      const notifications = await notificationService.getUserNotifications(req.user.id);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Notifications retrieved successfully',
        data: notifications
      });
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      const notification = await notificationService.markAsRead(req.params.id, req.user.id);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'Notification marked as read',
        data: notification
      });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      await notificationService.markAllAsRead(req.user.id);
      return sendSuccess(res, {
        statusCode: 200,
        message: 'All notifications marked as read',
        data: { success: true }
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
