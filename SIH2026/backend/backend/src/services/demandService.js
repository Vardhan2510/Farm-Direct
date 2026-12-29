const { Demand, User } = require('../models');

class DemandService {
  async getAllDemands(filters = {}) {
    const where = {};
    if (filters.userId) {
      where.userId = filters.userId;
    }
    if (filters.status) {
      const { Op } = require('sequelize');
      const st = filters.status.toLowerCase();
      if (st === 'active' || st === 'open') {
        where.status = { [Op.in]: ['OPEN', 'Active', 'open', 'active'] };
      } else {
        where.status = filters.status;
      }
    }

    return await Demand.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone', 'location'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getDemandById(id) {
    return await Demand.findByPk(id, {
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone', 'location'] }
      ]
    });
  }

  async createDemand(demandData, user) {
    const payload = {
      userId: user?.id || demandData.userId || undefined,
      product: demandData.product || demandData.cropName,
      qtyKg: Number(demandData.qtyKg || demandData.quantity) || 0,
      maxPricePerKg: Number(demandData.maxPricePerKg || demandData.targetPrice) || 0,
      minPricePerKg: Number(demandData.minPricePerKg) || undefined,
      priceRange: demandData.priceRange || undefined,
      buyerType: demandData.buyerType || demandData.organization || 'Restaurant',
      buyerName: user?.name || demandData.buyerName || 'Local Buyer',
      buyerContact: user?.phone || demandData.buyerContact || demandData.buyerPhone || '',
      buyerLocation: user?.location || demandData.buyerLocation || demandData.deliveryLocation || 'Regional Hub',
      requiredBy: demandData.requiredBy || demandData.neededBy || new Date().toISOString().split('T')[0],
      status: demandData.status || 'Active',
      notes: demandData.notes || ''
    };
    return await Demand.create(payload);
  }
}

module.exports = new DemandService();
