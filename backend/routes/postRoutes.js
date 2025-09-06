const express = require('express');
const router = express.Router();
const PostController = require('../controllers/postController');
const { authenticate } = require('../middleware/auth');

// Protected routes (cần authentication qua apiKey)
router.post('/', authenticate, PostController.createPost);
router.put('/:id', authenticate, PostController.updatePost);

// Public routes (optional - không bắt buộc theo yêu cầu)
router.get('/', PostController.getAllPosts);
router.get('/:id', PostController.getPost);
router.get('/user/:userId', PostController.getPostsByUser);

module.exports = router;