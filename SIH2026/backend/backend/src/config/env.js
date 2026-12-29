const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT, 10) || 5000,
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',

  DB: {
    HOST: process.env.DB_HOST || '127.0.0.1',
    PORT: parseInt(process.env.DB_PORT, 10) || 5432,
    NAME: process.env.DB_NAME || 'farmer_marketplace',
    USER: process.env.DB_USER || 'postgres',
    PASSWORD: process.env.DB_PASSWORD || 'postgres',
    DIALECT: process.env.DB_DIALECT || 'sqlite',
    LOGGING: process.env.DB_LOGGING === 'true'
  },

  JWT: {
    SECRET: process.env.JWT_SECRET || 'sih2026_super_secure_jwt_access_secret_farmer_marketplace_token',
    ACCESS_EXPIRE: process.env.JWT_ACCESS_EXPIRE || '15m',
    REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'sih2026_super_secure_jwt_refresh_secret_farmer_marketplace_token',
    REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '7d'
  },

  GOOGLE_MAPS_API_KEY: process.env.GOOGLE_MAPS_API_KEY || '',

  FACTORY: {
    NAME: process.env.FACTORY_NAME || 'Bhimavaram Central Agri Hub & Factory',
    LOCATION: process.env.FACTORY_ADDRESS || 'Bhimavaram Central Depot, West Godavari',
    LATITUDE: parseFloat(process.env.FACTORY_LATITUDE) || 16.5449,
    LONGITUDE: parseFloat(process.env.FACTORY_LONGITUDE) || 81.5212
  }
};

module.exports = env;
