const { GroupOrder, GroupMember, User, Farmer, Product, sequelize } = require('../models');
const { Op } = require('sequelize');

class GroupService {
  async getAllGroups(filters = {}) {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.cropName) where.cropName = filters.cropName;
    if (filters.farmerId) where.farmerId = filters.farmerId;

    return await GroupOrder.findAll({
      where,
      include: [
        { model: GroupMember, as: 'members', attributes: ['id', 'userName', 'quantity', 'pledgedPrice', 'status'] },
        { model: Farmer, as: 'farmer', attributes: ['id', 'name', 'location', 'phone', 'rating'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async getGroupById(id) {
    return await GroupOrder.findByPk(id, {
      include: [
        { model: GroupMember, as: 'members', include: [{ model: User, as: 'user', attributes: ['id', 'name', 'phone'] }] },
        { model: Farmer, as: 'farmer', attributes: ['id', 'name', 'location', 'phone', 'rating'] }
      ]
    });
  }

  async createGroup(groupData, creatorUser) {
    const payload = {
      ...groupData,
      creatorUserId: creatorUser?.id || groupData.creatorUserId,
      currentQty: Number(groupData.initialQty) || 0,
      deliveryFee: Number(groupData.deliveryFee) || 50.0,
      status: 'OPEN'
    };

    // Auto-match farmer who has listed this produce if farmerId was not explicitly provided
    if (!payload.farmerId && groupData.cropName) {
      try {
        const matchedProduct = await Product.findOne({
          where: {
            name: { [Op.like]: `%${groupData.cropName.trim()}%` }
          }
        });
        if (matchedProduct && matchedProduct.farmerId) {
          payload.farmerId = matchedProduct.farmerId;
        }
      } catch (err) {
        console.warn('Auto-match farmer for group failed:', err.message);
      }
    }

    const group = await GroupOrder.create(payload);

    // If creator pledged an initial quantity, register as first member
    if (creatorUser && Number(groupData.initialQty) > 0) {
      await GroupMember.create({
        groupOrderId: group.id,
        userId: creatorUser.id,
        userName: creatorUser.name || 'Group Creator',
        userPhone: creatorUser.phone || '',
        quantity: Number(groupData.initialQty),
        pledgedPrice: group.targetPrice || group.basePrice,
        deliveryAddress: creatorUser.location || groupData.deliveryHub || ''
      });
    }

    return await this.getGroupById(group.id);
  }

  async joinGroup(groupId, memberData, user) {
    const t = await sequelize.transaction();
    try {
      const group = await GroupOrder.findByPk(groupId, { transaction: t, lock: true });
      if (!group) {
        throw new Error(`Group order ${groupId} not found`);
      }

      if (group.status !== 'OPEN' && group.status !== 'TARGET_REACHED') {
        throw new Error(`Group order is no longer accepting new pledges (Status: ${group.status})`);
      }

      const pledgeQty = Number(memberData.quantity) || 1;
      const newCurrentQty = Number(group.currentQty) + pledgeQty;

      // Register member pledge
      const member = await GroupMember.create({
        groupOrderId: group.id,
        userId: user?.id || memberData.userId,
        userName: user?.name || memberData.userName || 'Community Buyer',
        userPhone: user?.phone || memberData.userPhone || '',
        quantity: pledgeQty,
        pledgedPrice: group.targetPrice,
        deliveryAddress: memberData.deliveryAddress || user?.location || group.deliveryHub || '',
        status: 'JOINED'
      }, { transaction: t });

      // Update group currentQty and status
      const updates = { currentQty: newCurrentQty };
      if (newCurrentQty >= group.targetQty && group.status === 'OPEN') {
        updates.status = 'TARGET_REACHED';
      }

      await group.update(updates, { transaction: t });
      await t.commit();

      return {
        member,
        group: await this.getGroupById(groupId)
      };
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }
}

module.exports = new GroupService();
