const { Product, Farmer, sequelize } = require('../models');
const { ForbiddenError, NotFoundError } = require('../utils/errors');

class ProductService {
  async getAllProducts(filters = {}) {
    const where = {};
    if (filters.farmerId) {
      const farmerByUser = await Farmer.findOne({ where: { userId: filters.farmerId } });
      if (farmerByUser) {
        where.farmerId = farmerByUser.id;
      } else {
        where.farmerId = filters.farmerId;
      }
    }
    if (filters.userId) {
      const farmerByUser = await Farmer.findOne({ where: { userId: filters.userId } });
      if (farmerByUser) {
        where.farmerId = farmerByUser.id;
      }
    }
    if (filters.category && filters.category.toLowerCase() !== 'all') {
      where[sequelize.Sequelize.Op.and] = [
        sequelize.where(
          sequelize.fn('LOWER', sequelize.col('category')),
          filters.category.toLowerCase()
        )
      ];
    }
    return await Product.findAll({
      where,
      include: [
        { model: Farmer, as: 'farmer', attributes: ['id', 'userId', 'name', 'location', 'phone', 'rating'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getProductById(id) {
    return await Product.findByPk(id, {
      include: [
        { model: Farmer, as: 'farmer', attributes: ['id', 'userId', 'name', 'location', 'phone', 'rating'] }
      ]
    });
  }

  async createProduct(productData, user) {
    const payload = { ...productData };
    if (user && user.role === 'FARMER') {
      const { User } = require('../models');
      const dbUser = await User.findByPk(user.id);
      let farmer = await Farmer.findOne({ where: { userId: user.id } });
      const isVerified = Boolean((dbUser && dbUser.isVerified) || (farmer && farmer.isVerified));
      const hasVillage = Boolean((dbUser && dbUser.village) || (farmer && (farmer.village || farmer.location)));
      const hasAcres = Boolean((dbUser && dbUser.acres) || (farmer && farmer.farmSize));
      if (!isVerified || !hasVillage || !hasAcres) {
        throw new ForbiddenError('You must completely fill your profile (including village and farm acres) and verify your identity with OTP (Aadhaar, PAN, or Driver\'s License) before listing produce.');
      }
      if (!farmer) {
        farmer = await Farmer.create({
          userId: user.id,
          name: user.name || 'Farmer',
          phone: user.phone || '',
          location: user.location || payload.location || 'Local Farm',
          rating: 4.8,
          isVerified: true
        });
      }
      payload.farmerId = farmer.id;
    } else if (user) {
      let farmer = await Farmer.findOne({ where: { userId: user.id } });
      if (!farmer) {
        farmer = await Farmer.create({
          userId: user.id,
          name: user.name || 'Farmer',
          phone: user.phone || '',
          location: user.location || payload.location || 'Local Farm',
          rating: 4.8,
          isVerified: true
        });
      }
      payload.farmerId = farmer.id;
    } else if (payload.farmerId) {
      const farmer = (await Farmer.findByPk(payload.farmerId)) || (await Farmer.findOne({ where: { userId: payload.farmerId } }));
      if (farmer) {
        payload.farmerId = farmer.id;
        const { User } = require('../models');
        const dbUser = farmer.userId ? await User.findByPk(farmer.userId) : null;
        const isVerified = Boolean((dbUser && dbUser.isVerified) || farmer.isVerified);
        const hasVillage = Boolean((dbUser && dbUser.village) || farmer.village || farmer.location);
        const hasAcres = Boolean((dbUser && dbUser.acres) || farmer.farmSize);
        if (!isVerified || !hasVillage || !hasAcres) {
          throw new ForbiddenError('You must completely fill your profile (including village and farm acres) and verify your identity with OTP (Aadhaar, PAN, or Driver\'s License) before listing produce.');
        }
      } else {
        const anyFarmer = await Farmer.findOne();
        payload.farmerId = anyFarmer ? anyFarmer.id : null;
      }
    }
    if (payload.pricePerKg !== undefined && payload.price === undefined) {
      payload.price = payload.pricePerKg;
    }
    return await Product.create(payload);
  }

  async updateProduct(id, updateData, user) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new NotFoundError(`Product ${id} not found`);
    }

    if (user && user.role !== 'ADMIN') {
      const farmer = await Farmer.findOne({ where: { userId: user.id } });
      if (!farmer || product.farmerId !== farmer.id) {
        throw new ForbiddenError('You can only update your own produce listings');
      }
    }

    await product.update(updateData);
    return await this.getProductById(id);
  }

  async deleteProduct(id, user) {
    const product = await Product.findByPk(id);
    if (!product) {
      throw new NotFoundError(`Product ${id} not found`);
    }

    if (user && user.role !== 'ADMIN') {
      const farmer = await Farmer.findOne({ where: { userId: user.id } });
      if (!farmer || product.farmerId !== farmer.id) {
        throw new ForbiddenError('You can only delete your own produce listings');
      }
    }

    await product.destroy();
    return { success: true, message: 'Product listing removed successfully' };
  }
}

module.exports = new ProductService();
