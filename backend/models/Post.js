const database = require('../config/database');

class Post {
  constructor(data) {
    this._id = data._id;
    this.userId = data.userId;
    this.content = data.content;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }

  // Static methods
  static async create(postData) {
    // Validate required fields
    if (!postData.userId || !postData.content) {
      throw new Error('userId và content là bắt buộc');
    }

    // Create post in database
    const newPost = database.createPost({
      userId: postData.userId,
      content: postData.content
    });

    return new Post(newPost);
  }

  static async findById(id) {
    const post = database.findPostById(id);
    return post ? new Post(post) : null;
  }

  static async findAll() {
    const posts = database.findAllPosts();
    return posts.map(post => new Post(post));
  }

  static async findByUserId(userId) {
    const posts = database.findPostsByUserId(userId);
    return posts.map(post => new Post(post));
  }

  static async updateById(id, updateData, userId) {
    // Find post
    const post = database.findPostById(id);
    if (!post) {
      throw new Error('Bài post không tồn tại');
    }

    // Check ownership
    if (post.userId !== userId) {
      throw new Error('Bạn không có quyền cập nhật bài post này');
    }

    // Update post
    const updatedPost = database.updatePost(id, {
      content: updateData.content || post.content
    });

    return new Post(updatedPost);
  }

  // Instance methods
  toJSON() {
    return {
      _id: this._id,
      userId: this.userId,
      content: this.content,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}

module.exports = Post;