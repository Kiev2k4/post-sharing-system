const express = require('express');
const router = express.Router();
const UserController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');

// Public routes (không cần authentication)
router.post('/register', UserController.register);
router.post('/login', UserController.login);

// Protected routes (cần authentication)
router.get('/profile', authenticate, UserController.getProfile);
router.post('/logout', authenticate, UserController.logout);

module.exports = router;