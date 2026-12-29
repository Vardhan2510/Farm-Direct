const { Notification } = require('../models');

class NotificationService {
  async getUserNotifications(userId) {
    return await Notification.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
      limit: 50
    });
  }

  async markAsRead(notificationId, userId) {
    const notification = await Notification.findOne({
      where: { id: notificationId, userId }
    });
    if (!notification) {
      throw new Error('Notification not found');
    }
    await notification.update({ isRead: true });
    return notification;
  }

  async markAllAsRead(userId) {
    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );
    return { success: true };
  }

  async createNotification({ userId, title, message, type = 'ORDER_UPDATE', link = '' }) {
    return await Notification.create({
      userId,
      title,
      message,
      type,
      link,
      isRead: false
    });
  }
}

module.exports = new NotificationService();
