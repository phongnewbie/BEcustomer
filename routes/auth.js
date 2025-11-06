const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const auth = require('../middleware/auth');
const { isAdmin } = require('../middleware/role');

// Đăng ký
router.post('/register', authController.register);

// Đăng nhập
router.post('/login', authController.login);

// Lấy thông tin user hiện tại (cần đăng nhập)
router.get('/me', auth, authController.getMe);

// Admin routes
// Lấy danh sách tất cả users (chỉ admin)
router.get('/users', auth, isAdmin, authController.getAllUsers);

// Thay đổi role của user (chỉ admin)
router.put('/users/:userId/role', auth, isAdmin, authController.updateUserRole);

// Xóa user (chỉ admin)
router.delete('/users/:userId', auth, isAdmin, authController.deleteUser);

module.exports = router;

