import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import packageRoutes from './routes/packages.js';
import authRoutes from './routes/auth.js';
import customerRoutes from './routes/customers.js';
import orderRoutes from './routes/orders.js';
import paymentRoutes from './routes/payments.js';
import chatRoutes from './routes/chats.js';
import meRoutes from './routes/me.js';
import notificationRoutes from './routes/notifications.js';

// Load environment variables dari file .env
dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARE
// ============================================

// 1. CORS Middleware - Izinkan frontend (Vite dev server) akses API
// Dalam development, kita set asal ke localhost:5173 (default Vite port)
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? process.env.FRONTEND_URL || 'https://yourfrontenddomain.com'
    : ['http://localhost:5173', 'http://localhost:5174', 'http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. Body Parser Middleware - Parse JSON request body
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true }));

// 3. File upload / static assets
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

// ============================================
// ROUTES
// ============================================

/**
 * Health Check Endpoint
 * Untuk testing apakah server hidup
 * 
 * Contoh: GET http://localhost:3000/api/health
 * Response: { success: true, message: "Server berjalan" }
 */
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    success: true,
    message: 'Server CaterCase berjalan dengan baik 🚀',
    timestamp: new Date().toISOString()
  });
});

/**
 * Package Routes
 * Semua endpoint untuk packages: GET, POST, PUT, DELETE
 * Base path: /api/packages
 */
app.use('/api/packages', packageRoutes);
// Auth Routes (login)
app.use('/api/auth', authRoutes);
// Portal pelanggan (login required, role customer)
app.use('/api/me', meRoutes);
app.use('/api/notifications', notificationRoutes);

// Customer Routes
app.use('/api/customers', customerRoutes);
// Order Routes (protected)
app.use('/api/orders', orderRoutes);
// Payment Routes
app.use('/api/payments', paymentRoutes);
// Chat Routes
app.use('/api/chats', chatRoutes);

// ============================================
// 404 HANDLER - Route tidak ditemukan
// ============================================
app.use('*', (req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan',
    path: req.originalUrl
  });
});

// ============================================
// ERROR HANDLER - Global error handler
// ============================================
app.use((err: any, req: Request, res: Response) => {
  console.error('Global Error:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi error di server',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal Server Error'
  });
});

// ============================================
// START SERVER
// ============================================
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     CaterCase Backend Server Started! 🎉   ║
╠════════════════════════════════════════════╣
║ Server URL: http://localhost:${PORT}
║ Environment: ${process.env.NODE_ENV || 'development'}
║ Database: SQLite (${process.env.DATABASE_URL})
╚════════════════════════════════════════════╝
  `);
  console.log('Siap menerima request dari frontend! 🚀');
});

export default app;
