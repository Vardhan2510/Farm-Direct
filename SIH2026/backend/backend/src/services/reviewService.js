const { Review, Order, Farmer, User, sequelize } = require('../models');

class ReviewService {
  async getFarmerReviews(farmerId) {
    const where = {};
    if (farmerId) where.farmerId = farmerId;

    return await Review.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name'] },
        { model: Farmer, as: 'farmer', attributes: ['id', 'name'] }
      ],
      order: [['createdAt', 'DESC']]
    });
  }

  async createReview(reviewData, user) {
    const { orderId, farmerId, rating, comment } = reviewData;

    if (!rating || rating < 1 || rating > 5) {
      throw new Error('Rating must be between 1 and 5 stars');
    }

    // Verify order eligibility if orderId is provided
    let targetFarmerId = farmerId;
    if (orderId) {
      const order = await Order.findByPk(orderId);
      if (!order) {
        throw new Error(`Order ${orderId} not found`);
      }

      if ((order.status || '').toLowerCase() !== 'delivered') {
        throw new Error('Rating can only be submitted after the order has been delivered');
      }

      if (!targetFarmerId && order.farmerId) {
        targetFarmerId = order.farmerId;
      }

      // Check for duplicate review on same order
      const existing = await Review.findOne({ where: { orderId } });
      if (existing) {
        throw new Error('You have already submitted a review for this delivered order');
      }
    }

    if (!targetFarmerId) {
      throw new Error('Target farmer is required for submitting a review');
    }

    const t = await sequelize.transaction();
    try {
      const review = await Review.create({
        orderId: orderId || null,
        farmerId: targetFarmerId,
        userId: user.id,
        reviewerName: user.name || 'Verified Buyer',
        rating: Number(rating),
        comment: comment || ''
      }, { transaction: t });

      // Recalculate farmer's average rating
      const allFarmerReviews = await Review.findAll({
        where: { farmerId: targetFarmerId },
        attributes: ['rating'],
        transaction: t
      });

      if (allFarmerReviews.length > 0) {
        const total = allFarmerReviews.reduce((sum, r) => sum + r.rating, 0);
        const avg = Math.round((total / allFarmerReviews.length) * 10) / 10;
        await Farmer.update({ rating: avg }, { where: { id: targetFarmerId }, transaction: t });
      }

      await t.commit();
      return review;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }
}

module.exports = new ReviewService();
