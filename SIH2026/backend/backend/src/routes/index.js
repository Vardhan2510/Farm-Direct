const { Router } = require('express');
const authRoutes = require('./authRoutes');
const farmerRoutes = require('./farmerRoutes');
const productRoutes = require('./productRoutes');
const orderRoutes = require('./orderRoutes');
const demandRoutes = require('./demandRoutes');
const groupRoutes = require('./groupRoutes');
const matchingRoutes = require('./matchingRoutes');
const reviewRoutes = require('./reviewRoutes');
const notificationRoutes = require('./notificationRoutes');
const aiRoutes = require('./aiRoutes');
const deliveryRoutes = require('./deliveryRoutes');
const { sequelize } = require('../models');
const { sendSuccess } = require('../utils/response');

const router = Router();

/**
 * @route   GET /api/health
 * @desc    Check backend application and database health status
 * @access  Public
 */
router.get('/health', async (req, res) => {
  let dbStatus = 'CONNECTED';
  let dbDetails = 'Active';

  try {
    await sequelize.authenticate();
  } catch (error) {
    dbStatus = 'DISCONNECTED';
    dbDetails = error.original ? (error.original.message || error.original.code) : error.message;
  }

  return sendSuccess(res, {
    statusCode: 200,
    message: 'System health check completed',
    data: {
      application: {
        status: 'UP',
        uptime: `${process.uptime().toFixed(2)}s`,
        timestamp: new Date().toISOString()
      },
      database: {
        status: dbStatus,
        dialect: sequelize.getDialect(),
        details: dbStatus === 'CONNECTED' ? 'Healthy and responsive' : `Database offline (${dbDetails || 'Connection refused'})`
      }
    }
  });
});

// Mount modules
router.use('/auth', authRoutes);
router.use('/farmers', farmerRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/demands', demandRoutes);
router.use('/groups', groupRoutes);
router.use('/matches', matchingRoutes);
router.use('/reviews', reviewRoutes);
router.use('/notifications', notificationRoutes);
router.use('/ai', aiRoutes);
router.use('/delivery', deliveryRoutes);

module.exports = router;
