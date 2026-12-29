const { Farmer, Product, User } = require('../models');

class FarmerService {
  async getAllFarmers() {
    return await Farmer.findAll({
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Product, as: 'products' }
      ]
    });
  }

  async getFarmerById(id) {
    return await Farmer.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone'] },
        { model: Product, as: 'products' }
      ]
    });
  }

  async createFarmerProfile(farmerData) {
    return await Farmer.create(farmerData);
  }

  async updateFarmerProfile(id, updateData) {
    const farmer = await Farmer.findByPk(id);
    if (!farmer) {
      throw new Error(`Farmer ${id} not found`);
    }
    return await farmer.update(updateData);
  }
}

module.exports = new FarmerService();
