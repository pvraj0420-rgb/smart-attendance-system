const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const verifyToken = require('../middleware/auth.middleware');

// Authentication APIs (Sections 6.2 & 81)
router.post('/login', authController.login);
router.post('/admin-login', authController.adminLogin);
router.post('/admin/login', authController.adminLogin);
router.post('/employee-login', authController.employeeLogin);
router.post('/employee/login', authController.employeeLogin);

router.post('/logout', authController.logout);
router.get('/me', verifyToken, authController.getMe);

module.exports = router;
