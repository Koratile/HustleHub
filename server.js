const fs = require('fs');
const https = require('https');
const app = require('./app');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// SSL Certificate paths
const SSL_KEY_PATH = './config/ssl/key.pem';
const SSL_CERT_PATH = './config/ssl/cert.pem';

// Check if SSL certificates exist
const sslExists = fs.existsSync(SSL_KEY_PATH) && fs.existsSync(SSL_CERT_PATH);

if (!sslExists && NODE_ENV === 'production') {
  console.error('SSL certificates not found!');
  console.error(`Expected at: ${SSL_KEY_PATH} and ${SSL_CERT_PATH}`);
  console.error('Please run: npm run generate-cert');
  process.exit(1);
}

let server;

if (sslExists) {
  try {
    // Your SSL implementation
    const sslOptions = {
      key: fs.readFileSync(SSL_KEY_PATH),
      cert: fs.readFileSync(SSL_CERT_PATH)
    };

    server = https.createServer(sslOptions, app);
    
    server.listen(PORT, () => {
      console.log(`Secure server running at https://localhost:${PORT}`);
      console.log(`Environment: ${NODE_ENV}`);
      console.log(`Health Check: https://localhost:${PORT}/api/health`);
      console.log(`Auth Routes: https://localhost:${PORT}/api/v1/auth`);
    });
  } catch (error) {
    console.error('Error loading SSL certificates:', error.message);
    process.exit(1);
  }
} else {
  // HTTP fallback for development
  const http = require('http');
  server = http.createServer(app);
  
  server.listen(PORT, () => {
    console.log(`HTTP server running at http://localhost:${PORT} (DEV MODE)`);
    console.log(`Environment: ${NODE_ENV}`);
    console.log(`SSL not enabled - run "npm run generate-cert" for HTTPS`);
    console.log(`Health Check: http://localhost:${PORT}/api/health`);
    console.log(`Auth Routes: http://localhost:${PORT}/api/v1/auth`);
  });
}

//GRACEFUL SHUTDOWN
const shutdown = (signal) => {
  console.log(`\n ${signal} received. Closing server gracefully...`);
  server.close(() => {
    console.log('Server closed successfully');
    process.exit(0);
  });

  // Force close after 10 seconds if graceful shutdown fails
  setTimeout(() => {
    console.error(' Force closing server after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  shutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  shutdown('unhandledRejection');
});