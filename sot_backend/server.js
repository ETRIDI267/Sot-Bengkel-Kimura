import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { testConnection } from './config/database.js';
import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import criteriaRoutes from './routes/criteriaRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import sawRoutes from './routes/sawRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// =====================================================================
// MIDDLEWARE DASAR
// =====================================================================

// Keamanan HTTP headers
app.use(helmet());

// CORS — izinkan domain front-end
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

// Parser JSON body
app.use(express.json({ limit: '10mb' }));

// Parser URL-encoded body
app.use(express.urlencoded({ extended: true }));

// =====================================================================
// REGISTRASI ROUTES
// =====================================================================

app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/criteria', criteriaRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/saw', sawRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportRoutes);

// Root endpoint — health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'KIMURA SPK Backend API aktif',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      suppliers: '/api/suppliers',
      criteria: '/api/criteria',
      assessments: '/api/assessments',
      saw: '/api/saw',
      dashboard: '/api/dashboard',
      reports: '/api/reports'
    }
  });
});

// =====================================================================
// ERROR HANDLING MIDDLEWARE
// =====================================================================

// 404 handler — route tidak ditemukan
app.use(notFoundHandler);

// Global error handler — 500
app.use(errorHandler);

// =====================================================================
// START SERVER
// =====================================================================

async function startServer() {
  // Uji koneksi database
  await testConnection();

  app.listen(PORT, () => {
    console.log(`\n🚀 KIMURA SPK Backend berjalan di http://localhost:${PORT}`);
    console.log(`📋 API Docs: http://localhost:${PORT}/`);
    console.log(`🌐 CORS Origin: ${process.env.CORS_ORIGIN || 'http://localhost:5173'}`);
    console.log(`⚙  Mode: ${process.env.NODE_ENV || 'development'}\n`);
  });
}

startServer();
