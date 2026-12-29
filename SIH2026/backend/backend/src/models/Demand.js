const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Demand = sequelize.define('Demand', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    product: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    qtyKg: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'qty_kg'
    },
    maxPricePerKg: {
      type: DataTypes.FLOAT,
      allowNull: false,
      field: 'max_price_per_kg'
    },
    buyerType: {
      type: DataTypes.STRING(50),
      defaultValue: 'Restaurant',
      field: 'buyer_type'
    },
    buyerName: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'buyer_name'
    },
    buyerContact: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'buyer_contact'
    },
    buyerLocation: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'buyer_location'
    },
    requiredBy: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'required_by'
    },
    status: {
      type: DataTypes.STRING(30),
      defaultValue: 'Active'
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    tableName: 'demands',
    timestamps: true,
    underscored: true
  });

  return Demand;
};
