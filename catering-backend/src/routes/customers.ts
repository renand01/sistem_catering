import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import bcrypt from 'bcryptjs';

const router = Router();
const prisma = new PrismaClient();

interface CreateCustomerBody {
  email: string;
  name: string;
  phone: string;
}

interface UpdateCustomerBody {
  email?: string;
  name?: string;
  phone?: string;
}

router.use(authMiddleware, requireRole('admin'));

const customerPublicSelect = {
  id: true,
  email: true,
  name: true,
  phone: true,
  createdAt: true,
  updatedAt: true,
} as const;

router.get('/', async (req: Request, res: Response) => {
  try {
    const customers = await prisma.customer.findMany({
      select: customerPublicSelect,
      orderBy: { createdAt: 'desc' }
    });

    res.json({ success: true, data: customers, count: customers.length });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data pelanggan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pelanggan diperlukan' });

    const customer = await prisma.customer.findUnique({
      where: { id },
      select: customerPublicSelect,
    });
    if (!customer) return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });

    res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Error fetching customer:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data pelanggan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as CreateCustomerBody;
    if (!body.email || !body.name || !body.phone) {
      return res.status(400).json({ success: false, message: 'Email, nama, dan telepon wajib diisi' });
    }

    const existing = await prisma.customer.findUnique({ where: { email: body.email } });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email pelanggan sudah terdaftar' });
    }

    const tempPassword = await bcrypt.hash('customer123', 10);
    const customer = await prisma.customer.create({
      data: {
        email: body.email.trim(),
        password: tempPassword,
        name: body.name.trim(),
        phone: body.phone.trim()
      },
      select: customerPublicSelect,
    });

    res.status(201).json({ success: true, message: 'Pelanggan berhasil dibuat', data: customer });
  } catch (error) {
    console.error('Error creating customer:', error);
    res.status(500).json({ success: false, message: 'Gagal membuat pelanggan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body as UpdateCustomerBody;
    if (!id) return res.status(400).json({ success: false, message: 'ID pelanggan diperlukan' });

    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });

    const updateData: UpdateCustomerBody = {};
    if (body.email) updateData.email = body.email.trim();
    if (body.name) updateData.name = body.name.trim();
    if (body.phone) updateData.phone = body.phone.trim();

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'Minimal ada satu field untuk diperbarui' });
    }

    if (updateData.email) {
      const existing = await prisma.customer.findUnique({ where: { email: updateData.email } });
      if (existing && existing.id !== id) {
        return res.status(400).json({ success: false, message: 'Email pelanggan sudah digunakan oleh akun lain' });
      }
    }

    const updated = await prisma.customer.update({
      where: { id },
      data: updateData,
      select: customerPublicSelect,
    });
    res.json({ success: true, message: 'Pelanggan berhasil diupdate', data: updated });
  } catch (error) {
    console.error('Error updating customer:', error);
    res.status(500).json({ success: false, message: 'Gagal mengupdate pelanggan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pelanggan diperlukan' });

    const customer = await prisma.customer.findUnique({ where: { id } });
    if (!customer) return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });

    const orders = await prisma.order.findMany({ where: { customerId: id } });
    if (orders.length > 0) {
      return res.status(400).json({ success: false, message: 'Tidak bisa menghapus pelanggan yang memiliki pesanan' });
    }

    await prisma.customer.delete({ where: { id } });
    res.json({ success: true, message: 'Pelanggan berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting customer:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus pelanggan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export default router;
