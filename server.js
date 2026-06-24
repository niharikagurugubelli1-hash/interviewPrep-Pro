// ============================================
// server.js - Main Entry Point
// InterviewPrep Pro Backend
// ============================================

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

// Connect to MongoDB
const dbConnection = connectDB();

const app = express();

// ============ SECURITY MIDDLEWARE ============
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: { success: false, message: 'Too many requests, please try again later.' }
});
app.use('/api/', limiter);

// ============ CORS - Allow ALL localhost origins ============
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (Postman, curl, mobile)
    if (!origin) return callback(null, true);

    // Allow ANY localhost or 127.0.0.1 on ANY port
    const allowedPatterns = [
      /^http:\/\/localhost(:\d+)?$/,
      /^http:\/\/127\.0\.0\.1(:\d+)?$/,
      /^http:\/\/0\.0\.0\.0(:\d+)?$/,
    ];

    const isAllowed = allowedPatterns.some(pattern => pattern.test(origin));
    if (isAllowed) return callback(null, true);

    // Allow production frontend from .env
    if (process.env.FRONTEND_URL && origin === process.env.FRONTEND_URL) {
      return callback(null, true);
    }

    // Development: allow everything
    if (process.env.NODE_ENV === 'development') {
      return callback(null, true);
    }

    // Default: allow all (tighten in production if needed)
    callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// ============ CORE MIDDLEWARE ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ============ API ROUTES ============
app.use('/api/auth',       require('./routes/authRoutes'));
app.use('/api/interviews', require('./routes/interviewRoutes'));
app.use('/api/results',    require('./routes/resultRoutes'));

// ============ HEALTH CHECK ============
app.get('/api/health', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState;
  
  const statusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  res.status(200).json({
    success: true,
    message: '🚀 InterviewPrep Pro API is running',
    version: '1.0.0',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
    database: {
      status: statusMap[dbStatus] || 'Unknown',
      connected: dbStatus === 1,
      host: mongoose.connection.host || 'Not Connected',
      database: mongoose.connection.name || 'N/A'
    },
    uptime: process.uptime(),
    server: {
      port: process.env.PORT || 5000,
      nodeVersion: process.version
    }
  });
});

// Root
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to InterviewPrep Pro API',
    docs: '/api/health',
    version: '1.0.0'
  });
});

// ============ DATABASE STATUS ============
app.get('/api/db-status', (req, res) => {
  const mongoose = require('mongoose');
  const dbStatus = mongoose.connection.readyState;
  
  const statusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  res.status(dbStatus === 1 ? 200 : 503).json({
    success: dbStatus === 1,
    status: statusMap[dbStatus],
    connected: dbStatus === 1,
    details: {
      host: mongoose.connection.host || 'N/A',
      database: mongoose.connection.name || 'N/A',
      readyState: dbStatus,
      readyStateDescription: statusMap[dbStatus]
    }
  });
});

// ============ ERROR HANDLING ============
// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ============ START SERVER ============
const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║     InterviewPrep Pro - Backend        ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n🚀 Server running on port     : ${PORT}`);
  console.log(`📍 Environment                : ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 API Base URL               : http://localhost:${PORT}/api`);
  console.log(`❤️  Health Check               : http://localhost:${PORT}/api/health`);
  console.log(`🍃 MongoDB                    : ${(process.env.MONGO_URI || '').substring(0, 50)}...`);
  console.log('\n✅ Ready to accept connections!\n');
});

// Unhandled rejections
process.on('unhandledRejection', (err) => {
  console.error('\n❌ Unhandled Rejection:', err.message);
  server.close(() => process.exit(1));
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  server.close(() => process.exit(0));
});

module.exports = app;