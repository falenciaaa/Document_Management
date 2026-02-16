const pool = require('../config/database');

class NotificationRepository {
  async create(data) {
    const result = await pool.query(
      'INSERT INTO notifications (user_id, type, title, message, related_id) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [data.userId, data.type, data.title, data.message, data.relatedId]
    );
    return result.rows[0].id;
  }

  async findByUserId(userId, onlyUnread = false) {
    let query = 'SELECT * FROM notifications WHERE user_id = $1';
    const params = [userId];

    if (onlyUnread) {
      query += ' AND is_read = FALSE';
    }

    query += ' ORDER BY created_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
  }

  async markAsRead(id, userId) {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2',
      [id, userId]
    );
  }

  async markAllAsRead(userId) {
    await pool.query(
      'UPDATE notifications SET is_read = TRUE WHERE user_id = $1 AND is_read = FALSE',
      [userId]
    );
  }

  async getUnreadCount(userId) {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [userId]
    );
    return parseInt(result.rows[0].count);
  }
}

module.exports = new NotificationRepository();