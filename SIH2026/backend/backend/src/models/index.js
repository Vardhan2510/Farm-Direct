const { sequelize } = require('../config/database');

const User = require('./User')(sequelize);
const Farmer = require('./Farmer')(sequelize);
const Product = require('./Product')(sequelize);
const Order = require('./Order')(sequelize);
const Demand = require('./Demand')(sequelize);
const GroupOrder = require('./GroupOrder')(sequelize);
const GroupMember = require('./GroupMember')(sequelize);
const Review = require('./Review')(sequelize);
const Notification = require('./Notification')(sequelize);

// Define Relationships & Associations
User.hasOne(Farmer, { foreignKey: 'userId', as: 'farmerProfile', onDelete: 'CASCADE' });
Farmer.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Farmer.hasMany(Product, { foreignKey: 'farmerId', as: 'products', onDelete: 'CASCADE' });
Product.belongsTo(Farmer, { foreignKey: 'farmerId', as: 'farmer' });

User.hasMany(Order, { foreignKey: 'userId', as: 'orders', onDelete: 'CASCADE' });
Order.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Farmer.hasMany(Order, { foreignKey: 'farmerId', as: 'farmerOrders', onDelete: 'SET NULL' });
Order.belongsTo(Farmer, { foreignKey: 'farmerId', as: 'farmer' });

Product.hasMany(Order, { foreignKey: 'productId', as: 'orders', onDelete: 'RESTRICT' });
Order.belongsTo(Product, { foreignKey: 'productId', as: 'product' });

User.hasMany(Demand, { foreignKey: 'userId', as: 'demands', onDelete: 'CASCADE' });
Demand.belongsTo(User, { foreignKey: 'userId', as: 'user' });

GroupOrder.hasMany(GroupMember, { foreignKey: 'groupOrderId', as: 'members', onDelete: 'CASCADE' });
GroupMember.belongsTo(GroupOrder, { foreignKey: 'groupOrderId', as: 'groupOrder' });

Farmer.hasMany(GroupOrder, { foreignKey: 'farmerId', as: 'groupOrders', onDelete: 'SET NULL' });
GroupOrder.belongsTo(Farmer, { foreignKey: 'farmerId', as: 'farmer' });

User.hasMany(GroupMember, { foreignKey: 'userId', as: 'groupPledges', onDelete: 'CASCADE' });
GroupMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Farmer.hasMany(Review, { foreignKey: 'farmerId', as: 'reviews', onDelete: 'CASCADE' });
Review.belongsTo(Farmer, { foreignKey: 'farmerId', as: 'farmer' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

const syncSchema = async () => {
  try {
    const isSqlite = sequelize.options.dialect === 'sqlite';
    if (isSqlite) {
      const userColumns = {
        id_type: 'TEXT',
        id_number: 'TEXT',
        id_verified_at: 'DATETIME',
        delivery_address: 'TEXT',
        preferred_slot: 'TEXT',
        business_name: 'TEXT',
        business_type: 'TEXT',
        gst_number: 'TEXT',
        village: 'TEXT',
        acres: 'REAL',
        farming_type: 'TEXT',
      };
      for (const [col, type] of Object.entries(userColumns)) {
        try {
          await sequelize.query(`ALTER TABLE users ADD COLUMN ${col} ${type};`);
        } catch (e) {}
      }

      const farmerColumns = {
        village: 'TEXT',
        farming_type: 'TEXT',
        id_type: 'TEXT',
        id_number: 'TEXT',
        id_verified_at: 'DATETIME',
      };
      for (const [col, type] of Object.entries(farmerColumns)) {
        try {
          await sequelize.query(`ALTER TABLE farmers ADD COLUMN ${col} ${type};`);
        } catch (e) {}
      }

      const orderColumns = {
        delivery_latitude: 'REAL',
        delivery_longitude: 'REAL',
        delivery_distance_km: 'REAL',
        delivery_charge: 'REAL',
      };
      for (const [col, type] of Object.entries(orderColumns)) {
        try {
          await sequelize.query(`ALTER TABLE orders ADD COLUMN ${col} ${type};`);
        } catch (e) {}
      }
    }
  } catch (err) {
    console.warn('Schema sync warning:', err.message);
  }
};

module.exports = {
  sequelize,
  syncSchema,
  User,
  Farmer,
  Product,
  Order,
  Demand,
  GroupOrder,
  GroupMember,
  Review,
  Notification
};
