import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import authMiddleware, { AuthRequest } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

const customerSelect = { id: true, email: true, name: true, phone: true } as const;
const adminSelect = { id: true, email: true, name: true } as const;

/**
 * GET /api/auth/session
 * Validasi token JWT dan kembalikan data user
 */
router.get('/session', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { sub, email, role } = req.user as { sub: string; email: string; role: string };

    if (role === 'admin') {
      const admin = await prisma.admin.findUnique({
        where: { id: sub },
        select: adminSelect,
      });
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Akun admin tidak ditemukan' });
      }
      return res.json({ success: true, role: 'admin', user: admin });
    }

    if (role === 'customer') {
      const customer = await prisma.customer.findUnique({
        where: { id: sub },
        select: customerSelect,
      });
      if (!customer) {
        return res.status(401).json({ success: false, message: 'Akun pelanggan tidak ditemukan' });
      }
      return res.json({ success: true, role: 'customer', user: customer });
    }

    return res.status(403).json({ success: false, message: 'Peran tidak dikenali' });
  } catch (error) {
    console.error('Session error:', error);
    return res.status(500).json({ success: false, message: 'Gagal memvalidasi sesi' });
  }
});

/**
 * POST /api/auth/login
 * Body: { email, password }
 */
router.post('/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email dan password diperlukan' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const admin = await prisma.admin.findUnique({ where: { email: normalizedEmail } });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const match = await bcrypt.compare(password, admin.password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const payload = { sub: admin.id, email: admin.email, role: 'admin' as const };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    return res.json({
      success: true,
      token,
      role: 'admin',
      user: { id: admin.id, email: admin.email, name: admin.name },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Server error saat login' });
  }
});

/**
 * POST /api/auth/customer/register
 */
router.post('/customer/register', async (req: Request, res: Response) => {
  const { email, password, name, phone } = req.body;

  if (!email || !password || !name || !phone) {
    return res.status(400).json({ success: false, message: 'Semua field wajib diisi' });
  }
  if (password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password minimal 6 karakter' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const existing = await prisma.customer.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const customer = await prisma.customer.create({
      data: {
        email: normalizedEmail,
        password: hashed,
        name: name.trim(),
        phone: phone.trim(),
      },
      select: customerSelect,
    });

    const payload = { sub: customer.id, email: customer.email, role: 'customer' as const };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    return res.status(201).json({ success: true, token, role: 'customer', user: customer });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Gagal mendaftar' });
  }
});

/**
 * POST /api/auth/customer/login
 */
router.post('/customer/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email dan password diperlukan' });
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const customer = await prisma.customer.findUnique({ where: { email: normalizedEmail } });
    if (!customer) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const match = await bcrypt.compare(password, customer.password);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Email atau password salah' });
    }

    const payload = { sub: customer.id, email: customer.email, role: 'customer' as const };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev_secret', { expiresIn: '7d' });

    return res.json({
      success: true,
      token,
      role: 'customer',
      user: {
        id: customer.id,
        email: customer.email,
        name: customer.name,
        phone: customer.phone,
      },
    });
  } catch (error) {
    console.error('Customer login error:', error);
    return res.status(500).json({ success: false, message: 'Server error saat login' });
  }
});

export default router;
