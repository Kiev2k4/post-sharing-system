const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const database = require('./config/database');

// Import routes
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

// Create Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API Routes
app.use('/users', userRoutes);
app.use('/posts', postRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Hệ thống chia sẻ bài viết API',
    version: '1.0.0',
    endpoints: {
      register: 'POST /users/register',
      login: 'POST /users/login',
      createPost: 'POST /posts?apiKey={apiKey}',
      updatePost: 'PUT /posts/:id?apiKey={apiKey}',
      getAllPosts: 'GET /posts',
      getPost: 'GET /posts/:id',
      getUserPosts: 'GET /posts/user/:userId'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint không tồn tại'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    success: false,
    error: 'Lỗi server: ' + err.message
  });
});

// Initialize database with seed data (optional)
database.seedData();

// Start server
app.listen(PORT, () => {
  console.log(`BACKEND SERVER STARTED`);
  console.log(`\nBackend API đang chạy tại: http://localhost:${PORT}`);
  console.log(`\nAPI Endpoints:`);
  console.log(`   POST   /users/register     - Đăng ký người dùng mới`);
  console.log(`   POST   /users/login        - Đăng nhập`);
  console.log(`   POST   /posts              - Tạo bài post mới (cần apiKey)`);
  console.log(`   PUT    /posts/:id          - Cập nhật bài post (cần apiKey)`);
  console.log(`   GET    /posts              - Lấy tất cả bài posts`);
  console.log(`   GET    /posts/:id          - Lấy một bài post`);
  console.log(`   GET    /posts/user/:userId - Lấy posts của user`);
  console.log(`\nSử dụng apiKey:`);
  console.log(`   - Query parameter: ?apiKey=your-api-key`);
  console.log(`   - Header: x-api-key: your-api-key`);
  console.log(`\nLưu ý: Frontend chạy trên port 8080`);
  console.log(`\nNhấn Ctrl+C để dừng server`);
});