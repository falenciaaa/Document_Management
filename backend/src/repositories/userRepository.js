const pool = require('../config/database');

class UserRepository {
  async create(email, password, name, role = 'USER') {
    const result = await pool.query(
      'INSERT INTO users (email, password, name, role) VALUES ($1, $2, $3, $4) RETURNING id',
      [email, password, name, role]
    );
    return result.rows[0].id;
  }

  async findByEmail(email) {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    return result.rows[0];
  }

  async findById(id) {
    const result = await pool.query(
      'SELECT id, email, name, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async getAdmins() {
    const result = await pool.query(
      'SELECT id FROM users WHERE role = $1',
      ['ADMIN']
    );
    return result.rows;
  }
}

module.exports = new UserRepository();