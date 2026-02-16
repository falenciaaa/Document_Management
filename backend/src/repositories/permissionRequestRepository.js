const pool = require('../config/database');

class PermissionRequestRepository {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO permission_requests 
       (document_id, request_type, requested_by, new_file_url, new_file_name, reason) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [data.documentId, data.requestType, data.requestedBy, data.newFileUrl, data.newFileName, data.reason]
    );
    return result.rows[0].id;
  }

  async findAll(filters = {}) {
    let query = `
      SELECT pr.*, 
             d.title as document_title,
             u1.name as requester_name,
             u2.name as approver_name
      FROM permission_requests pr
      LEFT JOIN documents d ON pr.document_id = d.id
      LEFT JOIN users u1 ON pr.requested_by = u1.id
      LEFT JOIN users u2 ON pr.approved_by = u2.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 0;

    if (filters.status) {
      paramCount++;
      query += ` AND pr.status = $${paramCount}`;
      params.push(filters.status);
    }

    if (filters.requestedBy) {
      paramCount++;
      query += ` AND pr.requested_by = $${paramCount}`;
      params.push(filters.requestedBy);
    }

    query += ' ORDER BY pr.created_at DESC';

    const result = await pool.query(query, params);
    return result.rows;
  }

  async findById(id) {
    const result = await pool.query(
      `SELECT pr.*, 
              d.title as document_title, d.file_url as current_file_url,
              u1.name as requester_name,
              u2.name as approver_name
       FROM permission_requests pr
       LEFT JOIN documents d ON pr.document_id = d.id
       LEFT JOIN users u1 ON pr.requested_by = u1.id
       LEFT JOIN users u2 ON pr.approved_by = u2.id
       WHERE pr.id = $1`,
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

    if (data.approvedBy !== undefined) {
      paramCount++;
      fields.push(`approved_by = $${paramCount}`);
      values.push(data.approvedBy);
    }

    if (data.adminComment !== undefined) {
      paramCount++;
      fields.push(`admin_comment = $${paramCount}`);
      values.push(data.adminComment);
    }

    if (fields.length === 0) return;

    paramCount++;
    values.push(id);
    await pool.query(
      `UPDATE permission_requests SET ${fields.join(', ')} WHERE id = $${paramCount}`,
      values
    );
  }

  async hasPendingRequest(documentId) {
    const result = await pool.query(
      'SELECT id FROM permission_requests WHERE document_id = $1 AND status = $2',
      [documentId, 'PENDING']
    );
    return result.rows.length > 0;
  }
}

module.exports = new PermissionRequestRepository();