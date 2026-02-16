const documentService = require('../services/documentService');
const { validationResult } = require('express-validator');

class DocumentController {
  async create(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'File is required' });
      }

      const data = {
        title: req.body.title,
        description: req.body.description,
        documentType: req.body.documentType,
        fileUrl: `/uploads/${req.file.filename}`,
        fileName: req.file.originalname,
        createdBy: req.user.id
      };

      const document = await documentService.createDocument(data);
      res.status(201).json(document);
    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const filters = {
        search: req.query.search,
        documentType: req.query.documentType,
        status: req.query.status,
        createdBy: req.query.createdBy
      };

      const pagination = {
        limit: parseInt(req.query.limit) || 10,
        offset: parseInt(req.query.offset) || 0
      };

      const result = await documentService.getDocuments(filters, pagination);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getById(req, res, next) {
    try {
      const document = await documentService.getDocumentById(req.params.id);
      res.json(document);
    } catch (error) {
      next(error);
    }
  }

  async requestReplace(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      if (!req.file) {
        return res.status(400).json({ error: 'File is required' });
      }

      const requestId = await documentService.requestReplace(
        req.params.id,
        req.user.id,
        `/uploads/${req.file.filename}`,
        req.file.originalname,
        req.body.reason
      );

      res.status(201).json({ requestId, message: 'Replace request submitted' });
    } catch (error) {
      next(error);
    }
  }

  async requestDelete(req, res, next) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const requestId = await documentService.requestDelete(
        req.params.id,
        req.user.id,
        req.body.reason
      );

      res.status(201).json({ requestId, message: 'Delete request submitted' });
    } catch (error) {
      next(error);
    }
  }

  async getPermissionRequests(req, res, next) {
    try {
      const filters = {
        status: req.query.status,
        requestedBy: req.user.role === 'ADMIN' ? undefined : req.user.id
      };

      const requests = await documentService.getPermissionRequests(filters);
      res.json(requests);
    } catch (error) {
      next(error);
    }
  }

  async getPermissionRequestById(req, res, next) {
    try {
      const request = await documentService.getPermissionRequestById(req.params.id);
      res.json(request);
    } catch (error) {
      next(error);
    }
  }

  async approveRequest(req, res, next) {
    try {
      await documentService.approveRequest(
        req.params.id,
        req.user.id,
        req.body.comment
      );
      res.json({ message: 'Request approved' });
    } catch (error) {
      next(error);
    }
  }

  async rejectRequest(req, res, next) {
    try {
      await documentService.rejectRequest(
        req.params.id,
        req.user.id,
        req.body.comment
      );
      res.json({ message: 'Request rejected' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DocumentController();
