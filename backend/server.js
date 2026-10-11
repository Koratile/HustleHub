require('dotenv').config();

const fs = require('fs');
const https = require('https');
const http = require('http');
const app = require('./app');
const { connectDB, disconnectDB } = require('./config/db');
const seedAdmin = require('./scripts/seedAdmin');

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

const SSL_KEY_PATH = './config/ssl/key.pem';
const SSL_CERT_PATH = './config/ssl/cert.pem';
const sslExists = fs.existsSync(SSL_KEY_PATH) && fs.existsSync(SSL_CERT_PATH);

let server;

async function startServer() {
  // 1. Connect to MongoDB
  await connectDB();

  // 2. Seed admin (idempotent)
  await seedAdmin();

  // 3. Start HTTPS or HTTP server
  if (sslExists) {
    const sslOptions = {
      key: fs.readFileSync(SSL_KEY_PATH, 'utf8'),
      cert: fs.readFileSync(SSL_CERT_PATH, 'utf8'),
    };
    server = https.createServer(sslOptions, app);
    server.listen(PORT, () => {
      console.log(`Secure server running at https://localhost:${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
      console.log(`Health Check: https://localhost:${PORT}/api/health`);
      console.log(`Auth Routes: https://localhost:${PORT}/api/v1/auth`);
    });
  } else {
    if (NODE_ENV === 'production') {
      console.error(' SSL certificates not found in production!');
      console.error(`   Expected: ${SSL_KEY_PATH} and ${SSL_CERT_PATH}`);
      console.error('   Run: npm run generate-cert');
      process.exit(1);
    }

    server = http.createServer(app);
    server.listen(PORT, () => {
      console.log(`HTTP server running at http://localhost:${PORT} (DEV MODE)`);
      console.log(`Environment: ${NODE_ENV}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
      console.log(`Auth Routes: http://localhost:${PORT}/api/v1/auth`);
    });
  }
}

const shutdown = (signal) => {
  console.log(`\n ${signal} received. Closing server gracefully...`);

  if (!server) {
    process.exit(0);
  }

  server.close(async () => {
    try {
      await disconnectDB();
    } catch (err) {
      console.error(' Error during DB disconnect:', err);
    }
    console.log(' Server closed successfully');
    process.exit(0);
  });

  // Safety net: force exit if graceful shutdown hangs
  const forceExitTimer = setTimeout(() => {
    console.error('  Force closing after timeout');
    process.exit(1);
  }, 10000);
  forceExitTimer.unref();
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  if (server) {
    shutdown('uncaughtException');
  } else {
    process.exit(1);
  }
});

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
  if (server) {
    shutdown('unhandledRejection');
  } else {
    process.exit(1);
  }
});

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});