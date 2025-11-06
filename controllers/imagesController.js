const path = require('path');
const fs = require('fs');
const Image = require('../models/Image');

// POST /api/images - upload 1 ảnh
exports.uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn file ảnh' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    const image = new Image({
      filename: req.file.filename,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size,
      url: fileUrl,
      uploadedBy: req.user._id
    });

    await image.save();
    await image.populate('uploadedBy', 'username email');

    return res.json({ success: true, message: 'Upload ảnh thành công', data: image });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi upload ảnh' });
  }
};

// POST /api/images/multiple - upload nhiều ảnh
exports.uploadMultipleImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Vui lòng chọn ít nhất một ảnh' });
    }

    const images = await Promise.all(
      req.files.map(async (file) => {
        const fileUrl = `/uploads/${file.filename}`;
        const image = new Image({
          filename: file.filename,
          originalname: file.originalname,
          mimetype: file.mimetype,
          size: file.size,
          url: fileUrl,
          uploadedBy: req.user._id
        });
        await image.save();
        await image.populate('uploadedBy', 'username email');
        return image;
      })
    );

    return res.json({ success: true, message: `Upload thành công ${images.length} ảnh`, data: { images } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi upload nhiều ảnh' });
  }
};

// GET /api/images - danh sách ảnh với pagination
exports.getImages = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const images = await Image.find()
      .populate('uploadedBy', 'username email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    const total = await Image.countDocuments();

    // Log để debug
    console.log(`📸 GET /api/images - Trả về ${images.length} ảnh (tổng: ${total})`);
    if (images.length > 0) {
      console.log('📸 Sample image URL:', images[0].url);
      console.log('📸 Sample filename:', images[0].filename);
    }

    return res.json({
      success: true,
      data: { images, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } }
    });
  } catch (err) {
    console.error('❌ Error in getImages:', err);
    return res.status(500).json({ success: false, message: err.message || 'Lỗi lấy danh sách ảnh' });
  }
};

// GET /api/images/:id - chi tiết ảnh
exports.getImageById = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id).populate('uploadedBy', 'username email');
    if (!image) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy ảnh' });
    }
    return res.json({ success: true, data: { image } });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi lấy ảnh' });
  }
};

// DELETE /api/images/:id - xóa ảnh
exports.deleteImage = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy ảnh' });
    }

    const isOwner = image.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ success: false, message: 'Không có quyền xóa ảnh này' });
    }

    const filePath = path.join(__dirname, '..', 'uploads', image.filename);
    if (fs.existsSync(filePath)) {
      try { fs.unlinkSync(filePath); } catch (_) {}
    }

    await Image.findByIdAndDelete(image._id);
    return res.json({ success: true, message: 'Xóa ảnh thành công' });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Lỗi xóa ảnh' });
  }
};


