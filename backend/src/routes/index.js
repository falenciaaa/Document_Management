const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const documentController = require('../controllers/documentController');
const notificationController = require('../controllers/notificationController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = process.env.UPLOAD_DIR || 'uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx|xls|xlsx|txt|jpg|jpeg|png/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Invalid file type'));
  }
});

const router = express.Router();

router.post('/auth/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty(),
  authController.register
);

router.post('/auth/login',
  body('email').isEmail(),
  body('password').notEmpty(),
  authController.login
);

router.get('/auth/me', authMiddleware, authController.me);

router.post('/documents',
  authMiddleware,
  upload.single('file'),
  body('title').notEmpty(),
  documentController.create
);

router.get('/documents', authMiddleware, documentController.getAll);

router.get('/documents/:id', authMiddleware, documentController.getById);

router.post('/documents/:id/replace',
  authMiddleware,
  upload.single('file'),
  body('reason').notEmpty(),
  documentController.requestReplace
);

router.post('/documents/:id/delete',
  authMiddleware,
  body('reason').notEmpty(),
  documentController.requestDelete
);

router.get('/permission-requests', authMiddleware, documentController.getPermissionRequests);

router.get('/permission-requests/:id', authMiddleware, documentController.getPermissionRequestById);

router.post('/permission-requests/:id/approve',
  authMiddleware,
  adminMiddleware,
  documentController.approveRequest
);

router.post('/permission-requests/:id/reject',
  authMiddleware,
  adminMiddleware,
  documentController.rejectRequest
);

router.get('/notifications', authMiddleware, notificationController.getAll);

router.get('/notifications/unread-count', authMiddleware, notificationController.getUnreadCount);

router.put('/notifications/:id/read', authMiddleware, notificationController.markAsRead);

router.put('/notifications/read-all', authMiddleware, notificationController.markAllAsRead);

module.exports = router;
