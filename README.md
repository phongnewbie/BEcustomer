# API Đăng Ký, Đăng Nhập và Upload Ảnh

## Hướng dẫn cài đặt và sử dụng

### Bước 1: Cài đặt dependencies

```bash
npm install
```

### Bước 2: Tạo file .env

Tạo file `.env` trong thư mục gốc với nội dung:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database_name?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3000
```

**Lấy MongoDB Atlas Connection String:**
1. Đăng nhập vào [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Tạo cluster (nếu chưa có)
3. Vào "Connect" → "Connect your application"
4. Copy connection string và thay `<password>` bằng password của bạn
5. Thay `<database_name>` bằng tên database bạn muốn

**Tạo JWT_SECRET:**
- Có thể dùng bất kỳ chuỗi ngẫu nhiên nào, ví dụ: `mySecretKey123!@#`

### Bước 3: Chạy server

```bash
npm start
```

Server sẽ chạy trên `http://localhost:3000`

---

## API Endpoints

### 1. Đăng ký (Register)

**Endpoint:** `POST /api/auth/register`

**Body (JSON):**
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "123456"
}
```

**Response thành công:**
```json
{
  "success": true,
  "message": "Đăng ký thành công",
  "data": {
    "user": {
      "id": "user_id",
      "username": "testuser",
      "email": "test@example.com"
    },
    "token": "jwt_token_here"
  }
}
```

**Ví dụ sử dụng với cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"123456\"}"
```

---

### 2. Đăng nhập (Login)

**Endpoint:** `POST /api/auth/login`

**Body (JSON):**
```json
{
  "email": "test@example.com",
  "password": "123456"
}
```

**Response thành công:**
```json
{
  "success": true,
  "message": "Đăng nhập thành công",
  "data": {
    "user": {
      "id": "user_id",
      "username": "testuser",
      "email": "test@example.com"
    },
    "token": "jwt_token_here"
  }
}
```

**Ví dụ sử dụng với cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"123456\"}"
```

---

### 3. Lấy thông tin user (Get Me)

**Endpoint:** `GET /api/auth/me`

**Header:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "username": "testuser",
      "email": "test@example.com"
    }
  }
}
```

**Ví dụ sử dụng với cURL:**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

### 4. Upload một ảnh (Single Upload)

**Endpoint:** `POST /api/upload/single`

**Header:**
```
Authorization: Bearer <token>
```

**Body (Form-data):**
- Key: `image`
- Value: File ảnh (jpg, png, gif, webp)
- Max size: 5MB

**Response:**
```json
{
  "success": true,
  "message": "Upload ảnh thành công",
  "data": {
    "filename": "image-1234567890-123456789.jpg",
    "originalname": "my-image.jpg",
    "size": 123456,
    "url": "/uploads/image-1234567890-123456789.jpg",
    "mimetype": "image/jpeg"
  }
}
```

**Ví dụ sử dụng với cURL:**
```bash
curl -X POST http://localhost:3000/api/upload/single \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "image=@/path/to/your/image.jpg"
```

**Truy cập ảnh:** `http://localhost:3000/uploads/filename.jpg`

---

### 5. Upload nhiều ảnh (Multiple Upload)

**Endpoint:** `POST /api/upload/multiple`

**Header:**
```
Authorization: Bearer <token>
```

**Body (Form-data):**
- Key: `images`
- Value: Nhiều file ảnh (tối đa 10 files)
- Max size mỗi file: 5MB

**Response:**
```json
{
  "success": true,
  "message": "Upload thành công 3 ảnh",
  "data": {
    "files": [
      {
        "filename": "images-1234567890-1.jpg",
        "originalname": "image1.jpg",
        "size": 123456,
        "url": "/uploads/images-1234567890-1.jpg",
        "mimetype": "image/jpeg"
      },
      {
        "filename": "images-1234567890-2.png",
        "originalname": "image2.png",
        "size": 234567,
        "url": "/uploads/images-1234567890-2.png",
        "mimetype": "image/png"
      }
    ]
  }
}
```

**Ví dụ sử dụng với cURL:**
```bash
curl -X POST http://localhost:3000/api/upload/multiple \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -F "images=@/path/to/image1.jpg" \
  -F "images=@/path/to/image2.png"
```

---

## Test với Postman

### 1. Test đăng ký:
- Method: `POST`
- URL: `http://localhost:3000/api/auth/register`
- Body → raw → JSON:
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "123456"
}
```

### 2. Test đăng nhập:
- Method: `POST`
- URL: `http://localhost:3000/api/auth/login`
- Body → raw → JSON:
```json
{
  "email": "test@example.com",
  "password": "123456"
}
```
- Copy `token` từ response

### 3. Test upload ảnh:
- Method: `POST`
- URL: `http://localhost:3000/api/upload/single`
- Headers:
  - Key: `Authorization`
  - Value: `Bearer YOUR_TOKEN_HERE`
- Body → form-data:
  - Key: `image` (chọn type: File)
  - Value: Chọn file ảnh

---

## Lưu ý

1. **Token JWT:** Sau khi đăng ký hoặc đăng nhập thành công, bạn sẽ nhận được token. Lưu token này và dùng cho các API cần authentication.

2. **Thư mục uploads:** Ảnh sẽ được lưu trong thư mục `uploads/` và có thể truy cập trực tiếp qua URL.

3. **File size:** Mỗi file tối đa 5MB.

4. **File types:** Chỉ chấp nhận: jpeg, jpg, png, gif, webp.

5. **MongoDB Atlas:** Đảm bảo IP của bạn đã được whitelist trong MongoDB Atlas (hoặc cho phép tất cả IP: 0.0.0.0/0).

---

## Cấu trúc thư mục

```
my-node-server/
├── config/
│   └── database.js          # Kết nối MongoDB
├── controllers/
│   ├── authController.js    # Xử lý đăng ký/đăng nhập
│   └── uploadController.js  # Xử lý upload
├── middleware/
│   ├── auth.js              # JWT authentication
│   └── upload.js            # Multer config
├── models/
│   └── User.js              # User model
├── routes/
│   ├── auth.js              # Auth routes
│   └── upload.js            # Upload routes
├── uploads/                 # Thư mục lưu ảnh (tự động tạo)
├── .env                     # File cấu hình (bạn cần tạo)
├── index.js                 # Entry point
└── package.json
```



