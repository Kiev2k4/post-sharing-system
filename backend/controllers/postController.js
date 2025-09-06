const Post = require('../models/Post');
const User = require('../models/User');

class PostController {
  // POST /posts - Create new post
  static async createPost(req, res) {
    try {
      const { content } = req.body;
      const userId = req.user._id;

      // Validate input
      if (!content) {
        return res.status(400).json({
          success: false,
          error: 'Content là bắt buộc'
        });
      }

      // Validate content length
      if (content.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Content không được để trống'
        });
      }

      if (content.length > 1000) {
        return res.status(400).json({
          success: false,
          error: 'Content không được vượt quá 1000 ký tự'
        });
      }

      // Create post
      const newPost = await Post.create({
        userId,
        content: content.trim()
      });

      // Return success response
      res.status(201).json({
        success: true,
        message: 'Tạo bài post thành công',
        data: {
          post: newPost.toJSON()
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // PUT /posts/:id - Update post
  static async updatePost(req, res) {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user._id;

      // Validate post ID
      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID bài post là bắt buộc'
        });
      }

      // Validate content
      if (!content) {
        return res.status(400).json({
          success: false,
          error: 'Content là bắt buộc để cập nhật'
        });
      }

      if (content.trim().length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Content không được để trống'
        });
      }

      if (content.length > 1000) {
        return res.status(400).json({
          success: false,
          error: 'Content không được vượt quá 1000 ký tự'
        });
      }

      // Update post
      const updatedPost = await Post.updateById(id, {
        content: content.trim()
      }, userId);

      // Return success response
      res.status(200).json({
        success: true,
        message: 'Cập nhật bài post thành công',
        data: {
          post: updatedPost.toJSON()
        }
      });

    } catch (error) {
      // Handle specific errors
      if (error.message === 'Bài post không tồn tại') {
        return res.status(404).json({
          success: false,
          error: error.message
        });
      }

      if (error.message === 'Bạn không có quyền cập nhật bài post này') {
        return res.status(403).json({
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

  // GET /posts - Get all posts (Optional)
  static async getAllPosts(req, res) {
    try {
      const posts = await Post.findAll();
      
      // Enrich posts with user information
      const enrichedPosts = await Promise.all(
        posts.map(async (post) => {
          const user = await User.findById(post.userId);
          return {
            ...post.toJSON(),
            author: user ? {
              _id: user._id,
              userName: user.userName,
              email: user.email
            } : null
          };
        })
      );

      res.status(200).json({
        success: true,
        data: {
          posts: enrichedPosts,
          total: enrichedPosts.length
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // GET /posts/:id - Get single post (Optional)
  static async getPost(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          error: 'ID bài post là bắt buộc'
        });
      }

      const post = await Post.findById(id);
      
      if (!post) {
        return res.status(404).json({
          success: false,
          error: 'Bài post không tồn tại'
        });
      }

      // Get author information
      const author = await User.findById(post.userId);

      res.status(200).json({
        success: true,
        data: {
          post: {
            ...post.toJSON(),
            author: author ? {
              _id: author._id,
              userName: author.userName,
              email: author.email
            } : null
          }
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }

  // GET /posts/user/:userId - Get posts by user (Optional)
  static async getPostsByUser(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          error: 'userId là bắt buộc'
        });
      }

      const posts = await Post.findByUserId(userId);
      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'Người dùng không tồn tại'
        });
      }

      res.status(200).json({
        success: true,
        data: {
          user: {
            _id: user._id,
            userName: user.userName,
            email: user.email
          },
          posts: posts.map(post => post.toJSON()),
          total: posts.length
        }
      });

    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Lỗi server: ' + error.message
      });
    }
  }
}

module.exports = PostController;