import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';

import { testConnection } from './config/database.js';
import authRoutes from './routes/authRoutes.js';
import supplierRoutes from './routes/supplierRoutes.js';
import criteriaRoutes from './routes/criteriaRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import sawRoutes from './routes/sawRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { notFoundHandler, errorHandler } from './middlewares/errorMiddleware.js';

dotenv.config();

const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 5000;

function validateStartupConfig() {
  const jwtSecret = (process.env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    console.error('✗ Konfigurasi error: JWT_SECRET wajib diisi pada environment variable.');
    process.exit(1);
  }
  if (isProd && jwtSecret.length < 32) {
    console.error('✗ Konfigurasi error: JWT_SECRET minimal 32 karakter pada mode production.');
    process.exit(1);
  }
  if (isProd && !(process.env.CORS_ORIGIN || '').trim()) {
    console.error('✗ Konfigurasi error: CORS_ORIGIN wajib diisi pada mode production.');
    process.exit(1);
  }
}

function buildCorsOptions() {
  const rawOrigins = process.env.CORS_ORIGIN || (isProd ? '' : 'http://localhost:5173');
  const allowedOrigins = rawOrigins
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  return {
    origin(origin, callback) {
      // Izinkan request tanpa origin (health check server-to-server, curl, Postman)
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} tidak diizinkan oleh kebijakan CORS.`));
    },
    credentials: true
  };
}

validateStartupConfig();

const app = express();

if (isProd) {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(cors(buildCorsOptions()));
app.use(express.json({ limit: '1mb' }));

// Root Health Check
app.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    message: 'KIMURA SPK Backend API is running',
    version: '1.0.0'
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/criteria', criteriaRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/saw', sawRoutes);
app.use('/api', dashboardRoutes);

// 404 & Global Error Handlers
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  const dbConnected = await testConnection();
  if (!dbConnected && isProd) {
    console.error('✗ Server production dihentikan karena gagal terhubung ke database.');
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`✓ Server KIMURA SPK berjalan pada port ${PORT} (mode: ${isProd ? 'production' : 'development'})`);
  });
}

startServer();
