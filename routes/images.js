const express = require('express');
const router = express.Router();
const imagesController = require('../controllers/imagesController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// Lấy danh sách ảnh (public)
router.get('/', imagesController.getImages);

// Lấy ảnh theo ID (public)
router.get('/:id', imagesController.getImageById);

// Upload một ảnh (cần đăng nhập)
router.post('/', auth, upload.single('image'), imagesController.uploadImage);

// Upload nhiều ảnh (cần đăng nhập)
router.post('/multiple', auth, upload.array('images', 10), imagesController.uploadMultipleImages);

// Xóa ảnh (cần đăng nhập)
router.delete('/:id', auth, imagesController.deleteImage);

module.exports = router;

