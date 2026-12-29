const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GroupOrder = sequelize.define('GroupOrder', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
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
    creatorUserId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'creator_user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    cropName: {
      type: DataTypes.STRING(150),
      allowNull: false,
      field: 'crop_name'
    },
    category: {
      type: DataTypes.STRING(50),
      defaultValue: 'Vegetables'
    },
    targetQty: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'target_qty'
    },
    currentQty: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
      field: 'current_qty'
    },
    unit: {
      type: DataTypes.STRING(20),
      defaultValue: 'kg'
    },
    basePrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'base_price'
    },
    targetPrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'target_price'
    },
    deliveryHub: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'delivery_hub'
    },
    deliveryFee: {
      type: DataTypes.FLOAT,
      defaultValue: 50.0,
      field: 'delivery_fee'
    },
    status: {
      type: DataTypes.STRING(30),
      defaultValue: 'OPEN' // OPEN, TARGET_REACHED, ORDERED, FULFILLED, CANCELLED
    },
    expiresAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'expires_at'
    }
  }, {
    tableName: 'group_orders',
    timestamps: true,
    underscored: true
  });

  return GroupOrder;
};
