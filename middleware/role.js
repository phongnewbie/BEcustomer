// Middleware kiểm tra quyền admin
const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Vui lòng đăng nhập'
    });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Bạn không có quyền truy cập. Chỉ admin mới có quyền này.'
    });
  }

  next();
};

// Middleware kiểm tra quyền (có thể là admin hoặc user)
const isAdminOrOwner = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Vui lòng đăng nhập'
    });
  }

  // Admin có thể làm mọi thứ
  if (req.user.role === 'admin') {
    return next();
  }

  // User chỉ có thể thao tác với dữ liệu của chính họ
  if (req.user._id.toString() === req.params.userId || req.user._id.toString() === req.body.userId) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Bạn không có quyền thực hiện hành động này'
  });
};

module.exports = { isAdmin, isAdminOrOwner };

