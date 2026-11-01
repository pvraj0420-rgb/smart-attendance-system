const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const verifyToken = require('../middleware/auth.middleware');

// Public Authentication & Registration Endpoints
router.post('/login', authController.login);
router.post('/admin-login', authController.adminLogin);
router.post('/admin/login', authController.adminLogin);
router.post('/employee-login', authController.employeeLogin);
router.post('/employee/login', authController.employeeLogin);

router.post('/register', authController.register);
router.post('/admin/register', authController.register);
router.post('/employee/register', authController.register);

router.post('/google', authController.googleAuth);
router.post('/google-login', authController.googleAuth);

router.get('/meta', authController.getAuthMeta);

// Protected session endpoints
router.post('/logout', authController.logout);
router.get('/me', verifyToken, authController.getMe);
router.put('/profile', verifyToken, authController.updateProfile);
router.put('/change-password', verifyToken, authController.changePassword);

module.exports = router;
