const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GroupMember = sequelize.define('GroupMember', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    groupOrderId: {
      type: DataTypes.UUID,
      allowNull: false,
      field: 'group_order_id',
      references: {
        model: 'group_orders',
        key: 'id'
      }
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
    userName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'user_name'
    },
    userPhone: {
      type: DataTypes.STRING(30),
      allowNull: true,
      field: 'user_phone'
    },
    quantity: {
      type: DataTypes.FLOAT,
      allowNull: false,
      defaultValue: 1
    },
    pledgedPrice: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'pledged_price'
    },
    deliveryAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'delivery_address'
    },
    status: {
      type: DataTypes.STRING(30),
      defaultValue: 'JOINED' // JOINED, CONFIRMED, CANCELLED
    }
  }, {
    tableName: 'group_members',
    timestamps: true,
    underscored: true
  });

  return GroupMember;
};
