const jwt = require('jsonwebtoken');
const User = require('../models/User');

// JWT Secret (trong production nên lưu trong environment variable)
const JWT_SECRET = 'your-secret-key-mern-post-sharing-2024';

// Storage for apiKeys (In-memory storage)
const apiKeyStorage = new Map();

// Generate apiKey format: mern-$userId$-$email$-$randomstring$
const generateApiKey = (userId, email) => {
  const randomString = Math.random().toString(36).substring(2, 15) + 
                       Math.random().toString(36).substring(2, 15);
  return `mern-$${userId}$-$${email}$-$${randomString}$`;
};

// Parse apiKey
const parseApiKey = (apiKey) => {
  if (!apiKey || !apiKey.startsWith('mern-$')) {
    return null;
  }
  
  const pattern = /^mern-\$(.+?)\$-\$(.+?)\$-\$(.+?)\$$/;
  const match = apiKey.match(pattern);
  
  if (!match) return null;
  
  return {
    userId: match[1],
    email: match[2],
    randomString: match[3]
  };
};

// Generate JWT Token (Alternative to apiKey)
const generateToken = (userId, email) => {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
};

// Verify JWT Token
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
};

// Create new session with apiKey
const createSession = (userId, email) => {
  // Remove old session if exists
  for (const [key, value] of apiKeyStorage) {
    if (value.userId === userId) {
      apiKeyStorage.delete(key);
    }
  }
  
  // Generate new apiKey
  const apiKey = generateApiKey(userId, email);
  
  // Store session
  apiKeyStorage.set(apiKey, {
    userId,
    email,
    createdAt: new Date(),
    jwtToken: generateToken(userId, email)
  });
  
  return apiKey;
};

// Authentication middleware
const authenticate = async (req, res, next) => {
  try {
    // Get apiKey from query parameter or header
    const apiKey = req.query.apiKey || req.headers['x-api-key'];
    
    if (!apiKey) {
      return res.status(401).json({
        success: false,
        error: 'apiKey là bắt buộc'
      });
    }
    
    // Parse and validate apiKey
    const parsedKey = parseApiKey(apiKey);
    if (!parsedKey) {
      return res.status(401).json({
        success: false,
        error: 'apiKey không đúng định dạng'
      });
    }
    
    // Check if apiKey exists in storage
    const session = apiKeyStorage.get(apiKey);
    if (!session) {
      return res.status(401).json({
        success: false,
        error: 'apiKey không hợp lệ hoặc đã hết hạn'
      });
    }
    
    // Validate apiKey components
    if (parsedKey.userId !== session.userId || parsedKey.email !== session.email) {
      return res.status(401).json({
        success: false,
        error: 'apiKey không hợp lệ'
      });
    }
    
    // Verify JWT token in session
    const decoded = verifyToken(session.jwtToken);
    if (!decoded) {
      apiKeyStorage.delete(apiKey);
      return res.status(401).json({
        success: false,
        error: 'Phiên đăng nhập đã hết hạn'
      });
    }
    
    // Get user from database
    const user = await User.findById(session.userId);
    if (!user) {
      apiKeyStorage.delete(apiKey);
      return res.status(401).json({
        success: false,
        error: 'Người dùng không tồn tại'
      });
    }
    
    // Attach user to request
    req.user = user;
    req.apiKey = apiKey;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Lỗi xác thực: ' + error.message
    });
  }
};

module.exports = {
  authenticate,
  createSession,
  generateToken,
  verifyToken
};