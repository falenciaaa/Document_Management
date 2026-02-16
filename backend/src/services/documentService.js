const documentRepository = require('../repositories/documentRepository');
const permissionRequestRepository = require('../repositories/permissionRequestRepository');
const notificationService = require('./notificationService');
const pool = require('../config/database');

class DocumentService {
  async createDocument(data) {
    const documentId = await documentRepository.create(data);
    return await documentRepository.findById(documentId);
  }

  async getDocuments(filters, pagination) {
    return await documentRepository.findAll(filters, pagination);
  }

  async getDocumentById(id) {
    const document = await documentRepository.findById(id);
    if (!document) {
      throw new Error('Document not found');
    }
    return document;
  }

  async requestReplace(documentId, userId, fileUrl, fileName, reason) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const document = await documentRepository.findById(documentId);
      if (!document) {
        throw new Error('Document not found');
      }

      if (document.status !== 'ACTIVE') {
        throw new Error('Document has pending request');
      }

      const hasPending = await permissionRequestRepository.hasPendingRequest(documentId);
      if (hasPending) {
        throw new Error('Document already has pending request');
      }

      await documentRepository.updateStatus(documentId, 'PENDING_REPLACE');

      const requestId = await permissionRequestRepository.create({
        documentId,
        requestType: 'REPLACE',
        requestedBy: userId,
        newFileUrl: fileUrl,
        newFileName: fileName,
        reason
      });

      await notificationService.notifyAdmins(
        'PERMISSION_REQUEST',
        'Document Replace Request',
        `Replace request for document: ${document.title}`,
        requestId
      );

      await client.query('COMMIT');
      return requestId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async requestDelete(documentId, userId, reason) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const document = await documentRepository.findById(documentId);
      if (!document) {
        throw new Error('Document not found');
      }

      if (document.status !== 'ACTIVE') {
        throw new Error('Document has pending request');
      }

      const hasPending = await permissionRequestRepository.hasPendingRequest(documentId);
      if (hasPending) {
        throw new Error('Document already has pending request');
      }

      await documentRepository.updateStatus(documentId, 'PENDING_DELETE');

      const requestId = await permissionRequestRepository.create({
        documentId,
        requestType: 'DELETE',
        requestedBy: userId,
        reason
      });

      await notificationService.notifyAdmins(
        'PERMISSION_REQUEST',
        'Document Delete Request',
        `Delete request for document: ${document.title}`,
        requestId
      );

      await client.query('COMMIT');
      return requestId;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async approveRequest(requestId, adminId, comment) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const request = await permissionRequestRepository.findById(requestId);
      if (!request) {
        throw new Error('Request not found');
      }

      if (request.status !== 'PENDING') {
        throw new Error('Request already processed');
      }

      await permissionRequestRepository.update(requestId, {
        status: 'APPROVED',
        approvedBy: adminId,
        adminComment: comment
      });

      if (request.request_type === 'REPLACE') {
        await documentRepository.update(request.document_id, {
          fileUrl: request.new_file_url,
          fileName: request.new_file_name,
          status: 'ACTIVE'
        });
      } else if (request.request_type === 'DELETE') {
        await documentRepository.delete(request.document_id);
      }

      await notificationService.createNotification(
        request.requested_by,
        'REQUEST_APPROVED',
        'Request Approved',
        `Your ${request.request_type.toLowerCase()} request for "${request.document_title}" has been approved`,
        requestId
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async rejectRequest(requestId, adminId, comment) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const request = await permissionRequestRepository.findById(requestId);
      if (!request) {
        throw new Error('Request not found');
      }

      if (request.status !== 'PENDING') {
        throw new Error('Request already processed');
      }

      await permissionRequestRepository.update(requestId, {
        status: 'REJECTED',
        approvedBy: adminId,
        adminComment: comment
      });

      await documentRepository.updateStatus(request.document_id, 'ACTIVE');

      await notificationService.createNotification(
        request.requested_by,
        'REQUEST_REJECTED',
        'Request Rejected',
        `Your ${request.request_type.toLowerCase()} request for "${request.document_title}" has been rejected`,
        requestId
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getPermissionRequests(filters) {
    return await permissionRequestRepository.findAll(filters);
  }

  async getPermissionRequestById(id) {
    const request = await permissionRequestRepository.findById(id);
    if (!request) {
      throw new Error('Request not found');
    }
    return request;
  }
}

module.exports = new DocumentService();