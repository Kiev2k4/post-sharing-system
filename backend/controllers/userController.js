const User = require('../models/User');
const { createSession } = require('../middleware/auth');

class UserController {
  // POST /users/register
  static async register(req, res) {
    try {
      const { userName, email, password } = req.body;

      // Validate input
      if (!userName || !email || !password) {
        return res.status(400).json({
          success: false,
          error: 'userName, email và password là bắt buộc'
        });
      }

      // Validate email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({
          success: false,
          error: 'Email không đúng định dạng'
        });
      }

      // Validate password length
      if (password.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'Mật khẩu phải có ít nhất 6 ký tự'
        });
      }

      // Create user
      const newUser = await User.create({
        userName,
        email,
        password
      });

      // Return success response
      res.status(201).json({
        success: true,
        message: 'Đăng ký thành công',
        data: {
          user: newUser
        }
      });

    } catch (error) {
      // Handle duplicate email error
      if (error.message.includes('Email đã tồn tại')) {
        return res.status(409).json({
          success: false,
          error: error.message
        });
      }

      // Handle other errors
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // POST /users/login
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Validate input
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email và password là bắt buộc'
        });
      }

      // Find user by email
      const user = await User.findByEmail(email);
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Email không tồn tại trong hệ thống'
        });
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          error: 'Mật khẩu không đúng'
        });
      }

      // Create session and generate apiKey
      const apiKey = createSession(user._id, user.email);

      // Return success response with apiKey
      res.status(200).json({
        success: true,
        message: 'Đăng nhập thành công',
        data: {
          apiKey,
          user: user.toJSON()
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // GET /users/profile (Optional - Get current user profile)
  static async getProfile(req, res) {
    try {
      // User is attached by auth middleware
      const user = req.user;

      res.status(200).json({
        success: true,
        data: {
          user: user.toJSON()
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // POST /users/logout (Optional - Invalidate apiKey)
  static async logout(req, res) {
    try {
      // apiKey is attached by auth middleware
      const apiKey = req.apiKey;
      
      // This would invalidate the apiKey in a real implementation
      // For now, we just return success
      
      res.status(200).json({
        success: true,
        message: 'Đăng xuất thành công'
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }
}

module.exports = UserController;