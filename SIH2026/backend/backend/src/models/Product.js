const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define('Product', {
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
    name: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    category: {
      type: DataTypes.STRING(50),
      allowNull: true,
      defaultValue: 'Vegetables'
    },
    price: {
      type: DataTypes.FLOAT,
      allowNull: false
    },
    unit: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: 'kg'
    },
    stockQuantity: {
      type: DataTypes.INTEGER,
      defaultValue: 100,
      field: 'stock_quantity'
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    imageUrl: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'image_url'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    isOrganic: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      field: 'is_organic'
    }
  }, {
    tableName: 'products',
    timestamps: true,
    underscored: true
  });

  return Product;
};
