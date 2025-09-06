const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = 8080; // Frontend chạy trên port 8080

// Middleware
app.use(cors());
app.use(express.static(path.join(__dirname)));

// Serve index.html cho root route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Serve tất cả static files (CSS, JS)
app.get('/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'style.css'));
});

app.get('/app.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'app.js'));
});

// Catch-all route - redirect về home
app.get('*', (req, res) => {
    res.redirect('/');
});

// Start server
app.listen(PORT, () => {
    console.log(`FRONTEND SERVER STARTED`);
    console.log(`\nFrontend đang chạy tại: http://localhost:${PORT}`);
    console.log(`\nHướng dẫn sử dụng:`);
    console.log(`   1. Mở trình duyệt và truy cập http://localhost:${PORT}`);
    console.log(`   2. Đăng ký tài khoản mới`);
    console.log(`   3. Đăng nhập và bắt đầu tạo bài viết`);
    console.log(`\nHot reload enabled - Tự động refresh khi thay đổi code`);
    console.log(`\nNhấn Ctrl+C để dừng server`);
});