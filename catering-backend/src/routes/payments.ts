import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import {
  notifyCustomerPaymentVerified,
  notifyCustomerPaymentRejected,
} from '../services/notifications.js';

const router = Router();
const prisma = new PrismaClient();
const uploadDir = path.join(process.cwd(), 'uploads');
const paymentUploadDir = path.join(uploadDir, 'payments');

if (!fs.existsSync(paymentUploadDir)) {
  fs.mkdirSync(paymentUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, paymentUploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({ storage });

interface CreatePaymentBody {
  paymentId: string;
  orderId: string;
  amount: number;
  paymentMethod: string;
  dpAmount?: number;
  status?: string;
}

interface UpdatePaymentBody {
  amount?: number;
  paymentMethod?: string;
  dpAmount?: number | null;
  status?: string;
}

router.use(authMiddleware, requireRole('admin'));

router.get('/', async (req: Request, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          include: { customer: true, package: true },
        },
      },
    });
    res.json({ success: true, data: payments, count: payments.length });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pembayaran diperlukan' });

    const payment = await prisma.payment.findUnique({ where: { id }, include: { order: true } });
    if (!payment) return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });

    res.json({ success: true, data: payment });
  } catch (error) {
    console.error('Error fetching payment:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil detail pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as CreatePaymentBody;
    if (!body.paymentId || !body.orderId || !body.amount || !body.paymentMethod) {
      return res.status(400).json({ success: false, message: 'paymentId, orderId, amount, dan paymentMethod wajib diisi' });
    }

    const order = await prisma.order.findUnique({ where: { id: body.orderId } });
    if (!order) return res.status(404).json({ success: false, message: 'Order tidak ditemukan' });

    const created = await prisma.payment.create({
      data: {
        paymentId: body.paymentId.trim(),
        orderId: body.orderId,
        amount: body.amount,
        paymentMethod: body.paymentMethod.trim(),
        dpAmount: body.dpAmount,
        status: body.status?.trim() || 'Menunggu Upload'
      }
    });

    res.status(201).json({ success: true, message: 'Pembayaran berhasil dibuat', data: created });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ success: false, message: 'Gagal membuat pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body as UpdatePaymentBody;
    if (!id) return res.status(400).json({ success: false, message: 'ID pembayaran diperlukan' });

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });

    const updateData: UpdatePaymentBody = {};
    if (body.amount !== undefined) updateData.amount = body.amount;
    if (body.paymentMethod) updateData.paymentMethod = body.paymentMethod.trim();
    if (body.dpAmount !== undefined) updateData.dpAmount = body.dpAmount;
    if (body.status) updateData.status = body.status.trim();

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'Minimal ada satu field untuk diperbarui' });
    }

    const updated = await prisma.payment.update({
      where: { id },
      data: updateData,
      include: { order: true },
    });

    if (body.status === 'Ditolak' && payment.status !== 'Ditolak' && updated.order) {
      await notifyCustomerPaymentRejected({
        customerId: updated.order.customerId,
        orderId: updated.order.id,
        orderCode: updated.order.orderId,
      });
    }

    res.json({ success: true, message: 'Pembayaran berhasil diupdate', data: updated });
  } catch (error) {
    console.error('Error updating payment:', error);
    res.status(500).json({ success: false, message: 'Gagal mengupdate pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pembayaran diperlukan' });

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });

    await prisma.payment.delete({ where: { id } });
    res.json({ success: true, message: 'Pembayaran berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting payment:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/:id/upload', upload.single('proof'), async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const type = (req.body.type as string) || 'transfer';

    if (!id) return res.status(400).json({ success: false, message: 'ID pembayaran diperlukan' });
    if (!req.file) return res.status(400).json({ success: false, message: 'File bukti tidak ditemukan' });

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });

    const imageUrl = `/uploads/payments/${req.file.filename}`;
    const updateData: any = { uploadDate: new Date() };

    if (type === 'dp') {
      updateData.dpImageUrl = imageUrl;
      updateData.status = 'Menunggu Verifikasi DP';
    } else if (type === 'receipt') {
      updateData.receiptImageUrl = imageUrl;
      updateData.status = 'Menunggu Verifikasi Nota';
    } else {
      updateData.imageUrl = imageUrl;
      updateData.status = 'Menunggu Verifikasi';
    }

    const updated = await prisma.payment.update({ where: { id }, data: updateData });
    res.json({ success: true, message: 'Bukti pembayaran berhasil diupload', data: updated });
  } catch (error) {
    console.error('Error uploading payment proof:', error);
    res.status(500).json({ success: false, message: 'Gagal mengupload bukti pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.patch('/:id/verify', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const type = (req.body.type as string) || (req.query.type as string) || 'transfer';
    if (!id) return res.status(400).json({ success: false, message: 'ID pembayaran diperlukan' });

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment) return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });

    let status = 'Diverifikasi';
    if (type === 'dp') status = 'DP Terverifikasi';
    if (type === 'receipt') status = 'Lunas';

    const updated = await prisma.payment.update({
      where: { id },
      data: {
        status,
        verifiedAt: new Date()
      },
      include: { order: true },
    });

    if (updated.order) {
      const labels: Record<string, string> = {
        dp: 'Bukti DP',
        receipt: 'Nota pembayaran',
        transfer: 'Bukti transfer',
      };
      await notifyCustomerPaymentVerified({
        customerId: updated.order.customerId,
        orderId: updated.order.id,
        orderCode: updated.order.orderId,
        paymentLabel: labels[type] ?? 'Pembayaran',
      });
    }

    res.json({ success: true, message: 'Pembayaran berhasil diverifikasi', data: updated });
  } catch (error) {
    console.error('Error verifying payment:', error);
    res.status(500).json({ success: false, message: 'Gagal memverifikasi pembayaran', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export default router;
