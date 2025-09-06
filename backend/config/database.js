// Mock Database (In-Memory) - Nhúng database trực tiếp vào code
class Database {
  constructor() {
    this.collections = {
      users: [],
      posts: []
    };
    this.counters = {
      users: 1,
      posts: 1
    };
  }

  // Generate ObjectId-like ID
  generateObjectId(collection) {
    const timestamp = Math.floor(Date.now() / 1000).toString(16);
    const machineId = Math.floor(Math.random() * 16777216).toString(16).padStart(6, '0');
    const processId = Math.floor(Math.random() * 65536).toString(16).padStart(4, '0');
    const counter = this.counters[collection]++;
    const counterHex = counter.toString(16).padStart(6, '0');
    
    return timestamp + machineId + processId + counterHex;
  }

  // User operations
  findUserByEmail(email) {
    return this.collections.users.find(user => user.email === email);
  }

  findUserById(id) {
    return this.collections.users.find(user => user._id === id);
  }

  createUser(userData) {
    const user = {
      _id: this.generateObjectId('users'),
      ...userData,
      createdAt: new Date()
    };
    this.collections.users.push(user);
    return user;
  }

  // Post operations
  findPostById(id) {
    return this.collections.posts.find(post => post._id === id);
  }

  findAllPosts() {
    return this.collections.posts.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }

  findPostsByUserId(userId) {
    return this.collections.posts.filter(post => post.userId === userId);
  }

  createPost(postData) {
    const post = {
      _id: this.generateObjectId('posts'),
      ...postData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.collections.posts.push(post);
    return post;
  }

  updatePost(id, updateData) {
    const index = this.collections.posts.findIndex(post => post._id === id);
    if (index === -1) return null;
    
    this.collections.posts[index] = {
      ...this.collections.posts[index],
      ...updateData,
      updatedAt: new Date()
    };
    return this.collections.posts[index];
  }

  // Seed initial data (optional)
  seedData() {
    // Add some test users
    const testUsers = [
      {
        userName: 'NguyenVanA',
        email: 'nguyena@gmail.com',
        password: '$2a$10$YourHashedPasswordHere' // bcrypt hash of 'password123'
      },
      {
        userName: 'TranThiB', 
        email: 'tranb@gmail.com',
        password: '$2a$10$YourHashedPasswordHere'
      }
    ];

    testUsers.forEach(user => {
      if (!this.findUserByEmail(user.email)) {
        this.createUser(user);
      }
    });
  }
}

// Singleton instance
const database = new Database();

module.exports = database;