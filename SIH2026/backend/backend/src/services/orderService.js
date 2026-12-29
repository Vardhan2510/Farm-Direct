const { Order, User, Product, Farmer, Notification, sequelize } = require('../models');
const deliveryService = require('./deliveryService');

class OrderService {
  async getAllOrders(filters = {}) {
    const where = {};
    if (filters.farmerId) {
      where.farmerId = filters.farmerId;
    }
    if (filters.userId) {
      where.userId = filters.userId;
    }
    if (filters.buyerPhone) {
      where.buyerPhone = filters.buyerPhone;
    }
    if (filters.type) {
      where.type = filters.type;
    }

    const orders = await Order.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email', 'phone', 'location'] },
        { model: Product, as: 'product' },
        { model: Farmer, as: 'farmer', attributes: ['id', 'name', 'phone', 'location'] }
      ],
      order: [['createdAt', 'DESC']]
    });

    return orders.map(order => {
      const orderObj = order.toJSON();
      if (orderObj.items && typeof orderObj.items === 'string') {
        try {
          orderObj.items = JSON.parse(orderObj.items);
        } catch (e) {
          // keep as string if parse fails
        }
      }
      return orderObj;
    });
  }

  async getOrdersByUser(userId) {
    return this.getAllOrders({ userId });
  }

  async getOrderById(orderId) {
    const order = await Order.findByPk(orderId, {
      include: [
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name', 'category', 'price', 'unit', 'imageUrl', 'description', 'location', 'isOrganic']
        },
        {
          model: Farmer,
          as: 'farmer',
          attributes: ['id', 'userId', 'name', 'location', 'phone', 'rating']
        },
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'phone', 'location']
        }
      ]
    });

    if (!order) return null;

    const orderObj = order.toJSON ? order.toJSON() : { ...order };
    if (orderObj.items && typeof orderObj.items === 'string') {
      try {
        orderObj.items = JSON.parse(orderObj.items);
      } catch (e) {}
    }

    if (!orderObj.items || !Array.isArray(orderObj.items) || orderObj.items.length === 0) {
      if (orderObj.product) {
        orderObj.items = [{
          productId: orderObj.productId,
          productName: orderObj.product.name,
          qtyKg: orderObj.quantity,
          pricePerKg: orderObj.product.price,
          totalPrice: orderObj.totalPrice,
          imageUrl: orderObj.product.imageUrl,
          unit: orderObj.product.unit || 'kg'
        }];
      } else {
        orderObj.items = [];
      }
    }

    orderObj.deliverySlot = orderObj.deliverySlot || 'Morning 07:00 AM - 10:00 AM';
    orderObj.collectionPoint = orderObj.collectionPoint || 'Bhimavaram Central Agri Hub';
    orderObj.totalAmount = Number(orderObj.totalPrice) || 0;

    return orderObj;
  }

  async createOrder(orderData, user) {
    const payload = { ...orderData };
    if (user) {
      if (!payload.userId) payload.userId = user.id;
      if (!payload.buyerName) payload.buyerName = user.name;
      if (!payload.buyerPhone) payload.buyerPhone = user.phone;
    }

    // Safely resolve userId to a valid user record & enforce verification
    let resolvedUser = null;
    if (payload.userId) {
      resolvedUser = await User.findByPk(payload.userId);
      if (!resolvedUser) {
        const defaultUser = await User.findOne({ where: { role: 'CONSUMER' } });
        payload.userId = defaultUser ? defaultUser.id : null;
        resolvedUser = defaultUser;
      }
    } else {
      const defaultUser = await User.findOne({ where: { role: 'CONSUMER' } });
      payload.userId = defaultUser ? defaultUser.id : null;
      resolvedUser = defaultUser;
    }

    // Requirement 4: Bulkbuyer and consumer can order produce after completely filling profile & verification
    if (resolvedUser) {
      const userRole = String(resolvedUser.role || '').toUpperCase();
      if (userRole === 'CONSUMER' || userRole.includes('BULK')) {
        if (!resolvedUser.isVerified) {
          throw new Error('Please completely fill your profile and verify your identity with OTP (Aadhaar, PAN, or Driver\'s License) before ordering produce.');
        }
        if (userRole.includes('BULK')) {
          const hasBizName = resolvedUser.businessName || payload.buyerName;
          const hasGst = resolvedUser.gstNumber || payload.gstNumber;
          if (!hasBizName || !hasGst) {
            throw new Error('Bulk buyers must provide business entity name and GST number in their profile before ordering.');
          }
        }
      }
    }

    // Safely resolve farmerId: if farmer's userId was provided, map to farmer.id
    if (payload.farmerId) {
      const farmerRecord = await Farmer.findByPk(payload.farmerId);
      if (!farmerRecord) {
        const farmerByUser = await Farmer.findOne({ where: { userId: payload.farmerId } });
        if (farmerByUser) {
          payload.farmerId = farmerByUser.id;
        } else {
          payload.farmerId = null;
        }
      }
    }

    if (payload.productId) {
      const prodRecord = await Product.findByPk(payload.productId);
      if (!prodRecord) payload.productId = null;
    }

    // Parse items to compute verified pricing from DB
    let parsedItemsList = [];
    if (typeof payload.items === 'string') {
      try { parsedItemsList = JSON.parse(payload.items); } catch (e) {}
    } else if (Array.isArray(payload.items)) {
      parsedItemsList = payload.items;
      payload.items = JSON.stringify(payload.items);
    }

    let verifiedSubtotal = 0;
    if (Array.isArray(parsedItemsList) && parsedItemsList.length > 0) {
      for (const item of parsedItemsList) {
        const pId = item.productId || item.id;
        const qty = Number(item.qtyKg) || Number(item.quantity) || 1;
        let price = Number(item.pricePerKg) || Number(item.price) || 0;
        if (pId) {
          const dbP = await Product.findByPk(pId);
          if (dbP && !isNaN(Number(dbP.price))) {
            price = Number(dbP.price);
          }
        }
        verifiedSubtotal += price * qty;
      }
    } else if (payload.productId) {
      const dbP = await Product.findByPk(payload.productId);
      const qty = Number(payload.quantity) || 1;
      const price = dbP ? Number(dbP.price) : (Number(payload.price) || 0);
      verifiedSubtotal = price * qty;
    }

    // Resolve coordinates & delivery distance
    let destCoords = null;
    const reqLat = Number(payload.deliveryLatitude !== undefined ? payload.deliveryLatitude : payload.latitude);
    const reqLon = Number(payload.deliveryLongitude !== undefined ? payload.deliveryLongitude : payload.longitude);
    const hasValidCoords = !isNaN(reqLat) && !isNaN(reqLon) && reqLat >= -90 && reqLat <= 90 && reqLon >= -180 && reqLon <= 180;

    if (hasValidCoords) {
      destCoords = {
        name: payload.deliveryAddress || 'Customer Selected Location',
        latitude: reqLat,
        longitude: reqLon,
        defaultKm: null
      };
    } else {
      destCoords = deliveryService.resolveLocationCoords(payload.deliveryAddress);
    }

    const originCoords = deliveryService.getFactoryLocation();
    const distanceKm = await deliveryService.calculateRouteDistance(originCoords, destCoords, destCoords.defaultKm);
    const calculatedDeliveryCharge = deliveryService.calculateDeliveryCharge(distanceKm);

    // Authoritative server-side total calculation: verified subtotal + verified delivery charge
    const verifiedTotal = Math.round(verifiedSubtotal + calculatedDeliveryCharge);
    payload.totalPrice = verifiedTotal > 0 ? verifiedTotal : (Number(payload.totalPrice) || 89);
    payload.deliveryDistanceKm = distanceKm;
    payload.deliveryCharge = calculatedDeliveryCharge;
    payload.deliveryLatitude = destCoords.latitude;
    payload.deliveryLongitude = destCoords.longitude;

    const orderQty = Number(payload.quantity) || (parsedItemsList.length > 0 ? parsedItemsList.reduce((sum, i) => sum + (Number(i.qtyKg) || Number(i.quantity) || 1), 0) : 1);
    payload.quantity = Math.round(orderQty);

    const t = await sequelize.transaction();
    try {
      // 1. Inventory deduction if single product
      if (payload.productId) {
        const product = await Product.findByPk(payload.productId, { transaction: t, lock: true });
        if (product) {
          if (product.stockQuantity < orderQty) {
            throw new Error(`Insufficient stock available for ${product.name}. Available: ${product.stockQuantity}, Requested: ${orderQty}`);
          }
          await product.update({ stockQuantity: product.stockQuantity - orderQty }, { transaction: t });
          if (!payload.farmerId && product.farmerId) {
            payload.farmerId = product.farmerId;
          }
        } else {
          payload.productId = null;
        }
      }

      // 2. Inventory deduction if items array present
      let parsedItems = null;
      if (typeof payload.items === 'string') {
        try { parsedItems = JSON.parse(payload.items); } catch (e) {}
      } else if (Array.isArray(payload.items)) {
        parsedItems = payload.items;
      }
      if (Array.isArray(parsedItems) && !payload.productId) {
        for (const item of parsedItems) {
          const pId = item.productId || item.id;
          const pQty = Number(item.quantity) || 1;
          if (pId) {
            const itemProd = await Product.findByPk(pId, { transaction: t, lock: true });
            if (itemProd) {
              if (itemProd.stockQuantity < pQty) {
                throw new Error(`Insufficient stock for ${itemProd.name}. Available: ${itemProd.stockQuantity}, Requested: ${pQty}`);
              }
              await itemProd.update({ stockQuantity: itemProd.stockQuantity - pQty }, { transaction: t });
            }
          }
        }
      }

      // 3. Foreign key safety checks
      if (payload.farmerId) {
        const farmerExists = await Farmer.findByPk(payload.farmerId, { transaction: t });
        if (!farmerExists) payload.farmerId = null;
      }

      const order = await Order.create(payload, { transaction: t });

      // 4. Create notification for buyer
      if (payload.userId) {
        await Notification.create({
          userId: payload.userId,
          title: 'Order Placed Successfully',
          message: `Your order #${order.id.slice(0, 8).toUpperCase()} for ₹${order.totalPrice} has been confirmed.`,
          type: 'ORDER_UPDATE',
          link: `/tracking/${order.id}`
        }, { transaction: t });
      }

      await t.commit();
      return order;
    } catch (err) {
      await t.rollback();
      throw err;
    }
  }

  async updateOrderStatus(orderId, status, paymentStatus, user) {
    const order = await Order.findByPk(orderId);
    if (!order) {
      throw new Error(`Order ${orderId} not found`);
    }

    if (user) {
      const userRole = (user.role || '').toUpperCase();
      if (userRole === 'CONSUMER' && status === 'Cancelled' && order.status !== 'Placed') {
        throw new Error('Consumers can only cancel orders while they are in Placed status');
      }
      if (userRole === 'FARMER' && (status === 'Confirmed' || status === 'Farmers Matched')) {
        const dbUser = await User.findByPk(user.id);
        const farmerRecord = await Farmer.findOne({ where: { userId: user.id } });
        const isVerified = Boolean((dbUser && dbUser.isVerified) || (farmerRecord && farmerRecord.isVerified));
        if (!isVerified) {
          throw new Error('You must completely fill your profile and verify your identity with OTP (Aadhaar, PAN, or Driver\'s License) before accepting orders.');
        }
      }
    }

    const updatePayload = { status };
    if (paymentStatus) {
      updatePayload.paymentStatus = paymentStatus;
    } else if (status === 'Delivered') {
      updatePayload.paymentStatus = 'Paid';
    }
    await order.update(updatePayload);

    if (order.userId) {
      try {
        await Notification.create({
          userId: order.userId,
          title: `Order Status: ${status}`,
          message: `Your order #${order.id.slice(0, 8).toUpperCase()} is now ${status}.`,
          type: 'ORDER_UPDATE',
          link: `/tracking/${order.id}`
        });
      } catch (notifErr) {}
    }

    return order;
  }
}

module.exports = new OrderService();
