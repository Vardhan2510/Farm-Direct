const { User } = require('../models');

/**
 * User Service - Data access operations for User model
 */
class UserService {
  async findById(id) {
    return await User.findByPk(id);
  }

  async findByEmail(email) {
    return await User.findOne({ where: { email } });
  }

  async updateRefreshToken(userId, refreshToken) {
    return await User.update(
      { refreshToken },
      { where: { id: userId } }
    );
  }

  async clearRefreshToken(userId) {
    return await User.update(
      { refreshToken: null },
      { where: { id: userId } }
    );
  }
}

module.exports = new UserService();
