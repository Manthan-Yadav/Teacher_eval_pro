import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });
dotenv.config();


import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import departmentRoutes from './routes/departmentRoutes.js';
import teacherRoutes from './routes/teacherRoutes.js';
import criteriaRoutes from './routes/criteriaRoutes.js';
import sessionRoutes from './routes/sessionRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import { runSeed } from './seeders/seed.js';
import { cleanupDuplicateEvaluations } from './utils/cleanDuplicates.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/criteria', criteriaRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notifications', notificationRoutes);

// Database Seeder Endpoint
app.post('/api/seed', async (req, res) => {
  try {
    const result = await runSeed();
    await cleanupDuplicateEvaluations();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Teacher Eval Pro Server Running' });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  await connectDB();
  try {
    await runSeed();
    await cleanupDuplicateEvaluations();
  } catch (err) {
    console.warn(`[Seed Warning] Auto-seeding skipped/failed: ${err.message}`);
  }
  app.listen(PORT, () => {
    console.log(`[Express] Server running on http://localhost:${PORT}`);
  });
}

startServer();
