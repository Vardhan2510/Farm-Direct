const app = require('./app');
const env = require('./config/env');
const { sequelize, testConnection } = require('./config/database');
// Ensure models are registered with Sequelize
require('./models');

const startServer = async () => {
  try {
    console.log('====================================================');
    console.log('Direct Farmer-Consumer Marketplace Backend');
    console.log('Smart India Hackathon 2026');
    console.log(`Environment: ${env.NODE_ENV} | Port: ${env.PORT}`);
    console.log('====================================================');

    // 1. Start HTTP Server immediately so endpoints are responsive
    const server = app.listen(env.PORT, () => {
      console.log(`✓ Server running at: http://localhost:${env.PORT}`);
      console.log(`✓ Health Check:     http://localhost:${env.PORT}/api/health`);
      console.log(`✓ Auth Endpoints:   http://localhost:${env.PORT}/api/auth`);
      console.log('====================================================');
    });

    // 2. Verify Database Connection & Sync schema
    const isConnected = await testConnection();
    if (isConnected) {
      try {
        console.log('Synchronizing database models...');
        await sequelize.sync();
        const { syncSchema } = require('./models');
        if (syncSchema) await syncSchema();
        console.log('✓ Database models synchronized successfully.');
      } catch (syncErr) {
        console.error('✗ Database model synchronization failed:', syncErr.message);
      }
    } else {
      console.warn('⚠️  Continuing with database offline. Health check and public routes remain active.');
    }

    // Graceful Shutdown listeners
    const gracefulShutdown = (signal) => {
      console.log(`\nReceived ${signal}. Gracefully shutting down...`);
      server.close(async () => {
        console.log('HTTP server closed.');
        try {
          await sequelize.close();
          console.log('Database connection closed.');
        } catch (dbErr) {
          console.error('Error closing database connection:', dbErr.message);
        }
        process.exit(0);
      });

      setTimeout(() => {
        console.error('Forced shutdown after timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections & uncaught exceptions
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

startServer();
