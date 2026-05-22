import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import authMiddleware, { AuthRequest } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import {
  notifyAdminNewOrder,
  notifyAdminPaymentProof,
  notifyCustomerOrderReceived,
  notifyCustomerPaymentInstruction,
} from '../services/notifications.js';

const router = Router();
const prisma = new PrismaClient();
const paymentUploadDir = path.join(process.cwd(), 'uploads', 'payments');

if (!fs.existsSync(paymentUploadDir)) {
  fs.mkdirSync(paymentUploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, paymentUploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname);
      cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
    },
  }),
});

router.use(authMiddleware, requireRole('customer'));

router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const customer = await prisma.customer.findUnique({
      where: { id: req.user!.sub },
      select: { id: true, email: true, name: true, phone: true, createdAt: true },
    });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });
    }
    return res.json({ success: true, data: customer });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil profil' });
  }
});

router.get('/orders', async (req: AuthRequest, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      where: { customerId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      include: { package: true, payments: true },
    });
    return res.json({ success: true, data: orders, count: orders.length });
  } catch (error) {
    console.error('Error fetching customer orders:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil pesanan' });
  }
});

router.post('/orders', async (req: AuthRequest, res: Response) => {
  try {
    const { packageId, eventDate, portions, address, paymentMethod } = req.body as {
      packageId?: string;
      eventDate?: string;
      portions?: number;
      address?: string;
      paymentMethod?: string;
    };

    if (!packageId || !eventDate || !portions || !address || !paymentMethod) {
      return res.status(400).json({ success: false, message: 'Semua field pesanan wajib diisi' });
    }

    const pkg = await prisma.package.findUnique({ where: { id: packageId } });
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Paket tidak ditemukan' });
    }
    if (portions < 1) {
      return res.status(400).json({ success: false, message: 'Jumlah porsi minimal 1' });
    }
    if (portions > pkg.stock) {
      return res.status(400).json({ success: false, message: 'Stok paket tidak mencukupi' });
    }

    const totalAmount = pkg.price * portions;
    const dpAmount = paymentMethod === 'COD' ? Math.round(totalAmount * 0.3) : null;
    const lastOrder = await prisma.order.findFirst({ orderBy: { createdAt: 'desc' }, select: { orderId: true } });
    const nextOrderNum = lastOrder ? parseInt(lastOrder.orderId.replace('ORD-', ''), 10) + 1 : 1;
    const orderId = `ORD-${String(nextOrderNum).padStart(3, '0')}`;
    const lastPayment = await prisma.payment.findFirst({ orderBy: { createdAt: 'desc' }, select: { paymentId: true } });
    const nextPayNum = lastPayment ? parseInt(lastPayment.paymentId.replace('PAY-', ''), 10) + 1 : 1;
    const paymentId = `PAY-${String(nextPayNum).padStart(3, '0')}`;
    const initialPaymentStatus =
      paymentMethod === 'COD' ? 'Menunggu Upload DP' : 'Menunggu Upload';

    const createdOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          orderId,
          customerId: req.user!.sub,
          packageId,
          eventDate: new Date(eventDate),
          portions,
          address: address.trim(),
          paymentMethod: paymentMethod.trim(),
          totalAmount,
          dpAmount,
          status: 'Menunggu Konfirmasi',
        },
      });

      await tx.package.update({
        where: { id: packageId },
        data: { stock: pkg.stock - portions },
      });

      await tx.payment.create({
        data: {
          paymentId,
          orderId: order.id,
          amount: totalAmount,
          dpAmount,
          paymentMethod: paymentMethod.trim(),
          status: initialPaymentStatus,
        },
      });

      return tx.order.findUnique({
        where: { id: order.id },
        include: { package: true, payments: true, customer: true },
      });
    });

    if (createdOrder) {
      const customer = await prisma.customer.findUnique({
        where: { id: req.user!.sub },
        select: { name: true },
      });
      await Promise.all([
        notifyAdminNewOrder({
          orderId: createdOrder.id,
          orderCode: createdOrder.orderId,
          customerName: customer?.name ?? 'Pelanggan',
          packageTitle: createdOrder.package?.title ?? 'Paket',
          paymentMethod: createdOrder.paymentMethod,
        }),
        notifyCustomerOrderReceived({
          customerId: req.user!.sub,
          orderId: createdOrder.id,
          orderCode: createdOrder.orderId,
        }),
        notifyCustomerPaymentInstruction({
          customerId: req.user!.sub,
          orderId: createdOrder.id,
          orderCode: createdOrder.orderId,
          paymentMethod: createdOrder.paymentMethod,
          dpAmount: createdOrder.dpAmount,
        }),
      ]);
    }

    return res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat',
      data: createdOrder,
    });
  } catch (error) {
    console.error('Error creating customer order:', error);
    return res.status(500).json({ success: false, message: 'Gagal membuat pesanan' });
  }
});

router.get('/payments', async (req: AuthRequest, res: Response) => {
  try {
    const payments = await prisma.payment.findMany({
      where: { order: { customerId: req.user!.sub } },
      orderBy: { createdAt: 'desc' },
      include: { order: { include: { package: true } } },
    });
    return res.json({ success: true, data: payments, count: payments.length });
  } catch (error) {
    console.error('Error fetching customer payments:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil pembayaran' });
  }
});

router.post('/payments/:id/upload', upload.single('proof'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const type = (req.body.type as string) || 'transfer';

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File bukti tidak ditemukan' });
    }

    const payment = await prisma.payment.findFirst({
      where: { id, order: { customerId: req.user!.sub } },
    });
    if (!payment) {
      return res.status(404).json({ success: false, message: 'Pembayaran tidak ditemukan' });
    }

    const imageUrl = `/uploads/payments/${req.file.filename}`;
    const updateData: Record<string, unknown> = { uploadDate: new Date() };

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

    const updated = await prisma.payment.update({
      where: { id },
      data: updateData,
      include: { order: { include: { package: true, customer: true } } },
    });

    if (updated.order) {
      const proofLabels: Record<string, string> = {
        dp: 'DP',
        receipt: 'nota',
        transfer: 'transfer',
      };
      await notifyAdminPaymentProof({
        orderId: updated.order.id,
        orderCode: updated.order.orderId,
        customerName: updated.order.customer?.name ?? 'Pelanggan',
        proofType: proofLabels[type] ?? 'pembayaran',
      });
    }

    return res.json({ success: true, message: 'Bukti pembayaran berhasil diupload', data: updated });
  } catch (error) {
    console.error('Error uploading payment:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengupload bukti' });
  }
});

router.get('/notifications', async (req: AuthRequest, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { recipientRole: 'customer', customerId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { order: { select: { orderId: true, status: true } } },
    });
    const unreadCount = await prisma.notification.count({
      where: { recipientRole: 'customer', customerId: req.user!.sub, read: false },
    });
    return res.json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching customer notifications:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil notifikasi' });
  }
});

router.patch('/notifications/read-all', async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { recipientRole: 'customer', customerId: req.user!.sub, read: false },
      data: { read: true },
    });
    return res.json({ success: true, message: 'Semua notifikasi ditandai dibaca' });
  } catch (error) {
    console.error('Error marking customer notifications read:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi' });
  }
});

router.patch('/notifications/:id/read', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.findFirst({
      where: { id, recipientRole: 'customer', customerId: req.user!.sub },
    });
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan' });
    }
    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    return res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error marking customer notification read:', error);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi' });
  }
});

router.get('/messages', async (req: AuthRequest, res: Response) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { customerId: req.user!.sub },
      orderBy: { createdAt: 'asc' },
    });
    return res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengambil pesan' });
  }
});

router.post('/messages', async (req: AuthRequest, res: Response) => {
  try {
    const { message } = req.body as { message?: string };
    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong' });
    }

    const chatMessage = await prisma.chatMessage.create({
      data: {
        customerId: req.user!.sub,
        sender: 'customer',
        message: message.trim(),
      },
    });

    return res.status(201).json({
      success: true,
      message: 'Pesan terkirim',
      data: chatMessage,
    });
  } catch (error) {
    console.error('Error sending message:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengirim pesan' });
  }
});

export default router;
