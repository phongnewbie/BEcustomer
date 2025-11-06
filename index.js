require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const imageRoutes = require('./routes/images');

// Kết nối MongoDB
connectDB();

const app = express();
const PORT = process.env.PORT;

// Middleware
app.use(cors({
  origin: '*', // Cho phép tất cả origins (trong production nên chỉ định domain cụ thể)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files từ thư mục uploads (đồng bộ với nơi multer lưu file)
const uploadsPath = path.join(__dirname, 'uploads');
app.use('/uploads', express.static(uploadsPath, {
  setHeaders: (res, filePath) => {
    // Cho phép CORS cho static files
    res.set('Access-Control-Allow-Origin', '*');
    res.set('Cache-Control', 'public, max-age=3600');
  }
}));
console.log('📁 Static uploads path:', uploadsPath);
console.log('📁 Static uploads exists:', require('fs').existsSync(uploadsPath));


// Routes
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);

// Test route để kiểm tra API có hoạt động
app.get('/api/test', (req, res) => {
  res.json({ 
    success: true, 
    message: 'API đang hoạt động bình thường',
    timestamp: new Date().toISOString(),
    uploadsPath: uploadsPath
  });
});

// Route test
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'API đang hoạt động',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me (cần token)',
        getAllUsers: 'GET /api/auth/users (cần token + admin)',
        updateUserRole: 'PUT /api/auth/users/:userId/role (cần token + admin)',
        deleteUser: 'DELETE /api/auth/users/:userId (cần token + admin)'
      },
      upload: {
        single: 'POST /api/upload/single (cần token)',
        multiple: 'POST /api/upload/multiple (cần token)'
      },
      images: {
        getAll: 'GET /api/images (có pagination: ?page=1&limit=10)',
        getById: 'GET /api/images/:id',
        delete: 'DELETE /api/images/:id (cần token)'
      }
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File quá lớn, tối đa 5MB'
      });
    }
  }
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Lỗi server'
  });
});


app.listen(PORT, () => {
  console.log(`Server đang chạy trên port ${PORT}`);
});

