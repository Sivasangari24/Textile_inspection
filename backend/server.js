const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./config/db');
const seedDatabase = require('./utils/seedData');

// Load environment variables
dotenv.config();

const app = express();

// Ensure upload directory exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Middleware
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Serve static uploaded files
app.use('/uploads', express.static(uploadDir));

// Route Handlers
const authRoutes = require('./routes/authRoutes');
const productionRoutes = require('./routes/productionRoutes');
const qualityInspectionRoutes = require('./routes/qualityInspectionRoutes');
const yarnInspectionRoutes = require('./routes/yarnInspectionRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/production', productionRoutes);
app.use('/api/quality-inspections', qualityInspectionRoutes);
app.use('/api/yarn-inspections', yarnInspectionRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'Secure Textile Quality Inspection Management System API',
  });
});

// Root API documentation endpoint
app.get('/', (req, res) => {
  res.send(`
    <div style="font-family: sans-serif; max-width: 600px; margin: 40px auto; padding: 24px; border-radius: 8px; border: 1px solid #e2e8f0; background: #f8fafc;">
      <h2 style="color: #1e1b4b; margin-top: 0;">🧵 Secure Textile Quality Inspection API</h2>
      <p style="color: #475569;">The backend service is actively running.</p>
      <ul style="color: #334155;">
        <li><strong>Auth:</strong> <code>/api/auth</code></li>
        <li><strong>Production:</strong> <code>/api/production</code></li>
        <li><strong>Quality Inspection:</strong> <code>/api/quality-inspections</code></li>
        <li><strong>Yarn Inspection:</strong> <code>/api/yarn-inspections</code></li>
        <li><strong>Dashboard:</strong> <code>/api/dashboard</code></li>
      </ul>
      <p style="color: #6366f1;">Status: <span style="color: #16a34a; font-weight: bold;">Healthy</span></p>
    </div>
  `);
});

// Global 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API endpoint '${req.originalUrl}' not found`,
  });
});

// Global Centralized Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);

  let statusCode = err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    const dupField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for '${dupField}'. Please use a unique value.`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // Multer file upload error
  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE'
      ? 'Uploaded image exceeds the 10MB size limit.'
      : err.message;
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 5000;

// Connect Database and start server
const startServer = async () => {
  try {
    await connectDB();
    await seedDatabase();

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`🧵 TEXTILE QUALITY INSPECTION MANAGEMENT SYSTEM 🧵`);
      console.log(`🚀 Server actively listening on port: ${PORT}`);
      console.log(`🔗 Health check: http://localhost:${PORT}/api/health`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('Failed to start server:', err.message);
  }
};

startServer();

