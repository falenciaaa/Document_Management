const pool = require('../config/database');

class DocumentRepository {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO documents (title, description, document_type, file_url, file_name, created_by) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [data.title, data.description, data.documentType, data.fileUrl, data.fileName, data.createdBy]
    );
    return result.rows[0].id;
  }

  async findAll(filters = {}, pagination = {}) {
    let query = `
      SELECT d.*, u.name as creator_name, u.email as creator_email
      FROM documents d
      LEFT JOIN users u ON d.created_by = u.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (filters.search) {
      paramCount++;
      query += ` AND (d.title ILIKE $${paramCount} OR d.description ILIKE $${paramCount})`;
      params.push(`%${filters.search}%`);
    }

    if (filters.documentType) {
      paramCount++;
      query += ` AND d.document_type = $${paramCount}`;
      params.push(filters.documentType);
    }

    if (filters.status) {
      paramCount++;
      query += ` AND d.status = $${paramCount}`;
      params.push(filters.status);
    }

    if (filters.createdBy) {
      paramCount++;
      query += ` AND d.created_by = $${paramCount}`;
      params.push(filters.createdBy);
    }

    const countQuery = query.replace('d.*, u.name as creator_name, u.email as creator_email', 'COUNT(*) as total');
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].total);

    query += ' ORDER BY d.created_at DESC';

    if (pagination.limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      params.push(pagination.limit);
      
      paramCount++;
      query += ` OFFSET $${paramCount}`;
      params.push(pagination.offset || 0);
    }

    const result = await pool.query(query, params);
    return { documents: result.rows, total };
  }

  async findById(id) {
    const result = await pool.query(
      `SELECT d.*, u.name as creator_name, u.email as creator_email
       FROM documents d
       LEFT JOIN users u ON d.created_by = u.id
       WHERE d.id = $1`,
      [id]
    );
    return result.rows[0];
  }

  async update(id, data) {
    const fields = [];
    const values = [];
    let paramCount = 0;

    if (data.status !== undefined) {
      paramCount++;
      fields.push(`status = $${paramCount}`);
      values.push(data.status);
    }

    if (data.fileUrl !== undefined) {
      paramCount++;
      fields.push(`file_url = $${paramCount}`);
      values.push(data.fileUrl);
      
      paramCount++;
      fields.push(`file_name = $${paramCount}`);
      values.push(data.fileName);
      
      fields.push('version = version + 1');
    }

    if (fields.length === 0) return;

    paramCount++;
    values.push(id);
    await pool.query(
      `UPDATE documents SET ${fields.join(', ')} WHERE id = $${paramCount}`,
      values
    );
  }

  async delete(id) {
    await pool.query('DELETE FROM documents WHERE id = $1', [id]);
  }

  async updateStatus(id, status) {
    await pool.query('UPDATE documents SET status = $1 WHERE id = $2', [status, id]);
  }
}

module.exports = new DocumentRepository();