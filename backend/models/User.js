const bcrypt = require('bcryptjs');
const database = require('../config/database');

class User {
  constructor(data) {
    this._id = data._id;
    this.userName = data.userName;
    this.email = data.email;
    this.password = data.password;
  }

  // Static methods
  static async create(userData) {
    // Validate required fields
    if (!userData.userName || !userData.email || !userData.password) {
      throw new Error('userName, email và password là bắt buộc');
    }

    // Check email uniqueness
    const existingUser = database.findUserByEmail(userData.email);
    if (existingUser) {
      throw new Error('Email đã tồn tại trong hệ thống');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(userData.password, 10);

    // Create user in database
    const newUser = database.createUser({
      userName: userData.userName,
      email: userData.email,
      password: hashedPassword
    });

    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  }

  static async findByEmail(email) {
    const user = database.findUserByEmail(email);
    return user ? new User(user) : null;
  }

  static async findById(id) {
    const user = database.findUserById(id);
    return user ? new User(user) : null;
  }

  // Instance methods
  async comparePassword(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
  }

  toJSON() {
    const { password, ...userWithoutPassword } = this;
    return userWithoutPassword;
  }
}

module.exports = User;