const { Sequelize } = require('sequelize');
const path = require('path');
const env = require('./env');

let sequelize;

if (env.DB.DIALECT === 'sqlite') {
  const isTest = process.env.NODE_ENV === 'test';
  const dbPath = isTest
    ? path.resolve(__dirname, '../../test_database.sqlite')
    : (process.env.DB_STORAGE 
        ? path.resolve(process.env.DB_STORAGE) 
        : path.resolve(__dirname, '../../database.sqlite'));
    
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: env.DB.LOGGING ? console.log : false,
    pool: {
      afterCreate: (conn, cb) => {
        conn.run('PRAGMA foreign_keys = ON;', cb);
      }
    }
  });
} else {
  sequelize = new Sequelize(
    env.DB.NAME,
    env.DB.USER,
    env.DB.PASSWORD,
    {
      host: env.DB.HOST,
      port: env.DB.PORT,
      dialect: env.DB.DIALECT,
      logging: env.DB.LOGGING ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );
}

const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✓ Database connection established successfully (${env.DB.DIALECT}).`);
    return true;
  } catch (error) {
    console.error('✗ Unable to connect to the database:', error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection
};
