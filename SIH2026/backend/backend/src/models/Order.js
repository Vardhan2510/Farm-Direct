const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Order = sequelize.define('Order', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'product_id',
      references: {
        model: 'products',
        key: 'id'
      }
    },
    farmerId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'farmer_id',
      references: {
        model: 'farmers',
        key: 'id'
      }
    },
    buyerName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'buyer_name'
    },
    buyerPhone: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'buyer_phone'
    },
    items: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    totalPrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'total_price'
    },
    status: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'Placed'
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'delivery_address'
    },
    deliveryLatitude: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'delivery_latitude'
    },
    deliveryLongitude: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'delivery_longitude'
    },
    deliveryDistanceKm: {
      type: DataTypes.FLOAT,
      allowNull: true,
      field: 'delivery_distance_km'
    },
    deliveryCharge: {
      type: DataTypes.FLOAT,
      allowNull: true,
      defaultValue: 0,
      field: 'delivery_charge'
    },
    deliverySlot: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'delivery_slot'
    },
    collectionPoint: {
      type: DataTypes.STRING(150),
      allowNull: true,
      field: 'collection_point'
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      defaultValue: 'COD',
      field: 'payment_method'
    },
    paymentStatus: {
      type: DataTypes.STRING(30),
      defaultValue: 'COMPLETED',
      field: 'payment_status'
    },
    type: {
      type: DataTypes.STRING(30),
      defaultValue: 'consumer'
    }
  }, {
    tableName: 'orders',
    timestamps: true,
    underscored: true
  });

  return Order;
};
