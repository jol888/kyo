const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const passport = require('passport');
const database = require('./config/database');
const authConfig = require('./config/auth-simple');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize database
database.connect().catch(err => {
  console.error('Failed to connect to database:', err);
  process.exit(1);
});

// Initialize authentication
authConfig.initPassport();

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : true, // 开发环境下允许所有
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(passport.initialize());

// Import routes
const authRoutes = require('./routes/auth-simple');
const projectRoutes = require('./routes/projects');

// Health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await database.query('SELECT 1');
    
    res.status(200).json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      service: 'vocaloid-index-backend',
      database: 'connected',
      environment: process.env.NODE_ENV || 'development'
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'vocaloid-index-backend',
      database: 'disconnected',
      error: error.message
    });
  }
});

// API routes
app.use('/api/auth', (req, res, next) => {
  console.log('API auth route hit', req.method, req.originalUrl);
  next();
}, authRoutes);
app.use('/api/projects', projectRoutes);

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Vocaloid Index API',
    version: '1.0.0',
    documentation: 'https://github.com/vocaloid-index/docs',
    endpoints: {
      auth: {
        github: '/api/auth/github',
        me: '/api/auth/me',
        logout: '/api/auth/logout'
      },
      projects: '/api/projects'
    },
    status: 'operational'
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`,
    available_endpoints: {
      api: '/api',
      health: '/api/health',
      auth: '/api/auth/*',
      projects: '/api/projects/*'
    }
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  await database.disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received. Shutting down gracefully...');
  await database.disconnect();
  process.exit(0);
});

// Start server
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════╗
║          Vocaloid Index Backend Server                   ║
╠══════════════════════════════════════════════════════════╣
║  Server running on: http://localhost:${PORT}                ║
║  Environment: ${process.env.NODE_ENV || 'development'}                ║
║  Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8080'} ║
║  Health check: http://localhost:${PORT}/health            ║
║  API: http://localhost:${PORT}/api                        ║
╚══════════════════════════════════════════════════════════╝
    `);
  });
}

module.exports = app;
