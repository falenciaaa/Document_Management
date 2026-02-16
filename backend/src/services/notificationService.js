const notificationRepository = require('../repositories/notificationRepository');
const userRepository = require('../repositories/userRepository');

class NotificationService {
  async createNotification(userId, type, title, message, relatedId = null) {
    return await notificationRepository.create({
      userId,
      type,
      title,
      message,
      relatedId
    });
  }

  async notifyAdmins(type, title, message, relatedId = null) {
    const admins = await userRepository.getAdmins();
    const notifications = admins.map(admin =>
      this.createNotification(admin.id, type, title, message, relatedId)
    );
    await Promise.all(notifications);
  }

  async getNotifications(userId, onlyUnread = false) {
    return await notificationRepository.findByUserId(userId, onlyUnread);
  }

  async markAsRead(id, userId) {
    await notificationRepository.markAsRead(id, userId);
  }

  async markAllAsRead(userId) {
    await notificationRepository.markAllAsRead(userId);
  }

  async getUnreadCount(userId) {
    return await notificationRepository.getUnreadCount(userId);
  }
}

module.exports = new NotificationService();
