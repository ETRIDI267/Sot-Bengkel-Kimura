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

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true
  })
);
app.use(express.json());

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
  await testConnection();
  app.listen(PORT, () => {
    console.log(`✓ Server KIMURA SPK berjalan pada http://localhost:${PORT}`);
  });
}

startServer();
