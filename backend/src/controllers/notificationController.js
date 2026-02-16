const notificationService = require('../services/notificationService');

class NotificationController {
  async getAll(req, res, next) {
    try {
      const onlyUnread = req.query.unread === 'true';
      const notifications = await notificationService.getNotifications(req.user.id, onlyUnread);
      res.json(notifications);
    } catch (error) {
      next(error);
    }
  }

  async markAsRead(req, res, next) {
    try {
      await notificationService.markAsRead(req.params.id, req.user.id);
      res.json({ message: 'Notification marked as read' });
    } catch (error) {
      next(error);
    }
  }

  async markAllAsRead(req, res, next) {
    try {
      await notificationService.markAllAsRead(req.user.id);
      res.json({ message: 'All notifications marked as read' });
    } catch (error) {
      next(error);
    }
  }

  async getUnreadCount(req, res, next) {
    try {
      const count = await notificationService.getUnreadCount(req.user.id);
      res.json({ count });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new NotificationController();
