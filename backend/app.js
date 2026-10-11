require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');
const hpp = require('hpp');

const authRoutes = require('./routes/authRoutes');
const gigRoutes = require('./routes/gigRoutes');
const { errorHandler } = require('./middleware/errorHandler');
const { limiter, authLimiter } = require('./middleware/rateLimiter');
const { requestLogger } = require('./middleware/logger');

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';

// SECURITY MIDDLEWARE
//sets secure HTTP headers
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
// credentials: true requires a specific origin 
const allowedOrigins = process.env.CORS_ORIGIN 
  ? process.env.CORS_ORIGIN.split(',') 
  : ['http://localhost:3000', 'http://localhost:3001', 'https://localhost:3000', 'https://localhost:3001'];

const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  credentials: true, // Allow cookies/auth headers
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));

//Logging: Morgan for HTTP request 
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));
// Custom request logger for audit trails
app.use(requestLogger);

//Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// RATE LIMITING
app.use('/api', limiter);

// Apply the stricter brute-force limit only to login attempts. This is
// mounted before authRoutes so rejected attempts are counted even when the
// supplied credentials are invalid.
app.use('/api/v1/auth/login', authLimiter);

// STATIC FILES
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Api Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/gigs', gigRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'HustleHub+ API is running',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      gigs: '/api/v1/gigs',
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
