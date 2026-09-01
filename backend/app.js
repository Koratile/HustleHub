require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const authRoutes = require('./routes/authRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { limiter, authLimiter } = require('./middleware/rateLimiter');
const { requestLogger } = require('./middleware/logger');

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';

// SECURITY MIDDLEWARE
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
}));

// CORS Configuration
const corsOptions = {
  origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true,
  optionsSuccessStatus: 200,
};
app.use(cors(corsOptions));


app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));
// Custom request logger for audit trails
app.use(requestLogger);


app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));


app.use('/api', limiter);

// Apply the stricter brute-force limit only to login attempts. This is
// mounted before authRoutes so rejected attempts are counted even when the
// supplied credentials are invalid.
app.use('/api/v1/auth/login', authLimiter);


app.use('/uploads', express.static(path.join(__dirname, 'uploads')));


app.use('/api/v1/auth', authRoutes);


app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'HustleHub+ API is running',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      health: '/api/health'
    }
  });
});

//404 HANDLER 
app.use((req, res) => {
  res.status(404).json({
    message: 'Resource not found',
    path: req.originalUrl,
  });
});

// GLOBAL ERROR HANDLER 
// Must be last - catches all errors
app.use(errorHandler);

module.exports = app;
