import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import {
  notifyCustomerOrderStatus,
  notifyCustomerOrderConfirmed,
} from '../services/notifications.js';

const router = Router();
const prisma = new PrismaClient();

interface CreateOrderBody {
  orderId: string;
  customerId: string;
  packageId: string;
  eventDate: string;
  portions: number;
  address: string;
  paymentMethod: string;
  totalAmount: number;
  dpAmount?: number;
}

interface UpdateOrderBody {
  customerId?: string;
  packageId?: string;
  eventDate?: string;
  portions?: number;
  address?: string;
  paymentMethod?: string;
  totalAmount?: number;
  dpAmount?: number | null;
  status?: string;
}

router.use(authMiddleware, requireRole('admin'));

router.get('/', async (req: Request, res: Response) => {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: { customer: true, package: true }
    });
    res.json({ success: true, data: orders, count: orders.length });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data pesanan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pesanan diperlukan' });

    const order = await prisma.order.findUnique({
      where: { id },
      include: { customer: true, package: true, payments: true }
    });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    res.json({ success: true, data: order });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil detail pesanan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/', async (req: Request, res: Response) => {
  try {
    const body = req.body as CreateOrderBody;
    if (!body.orderId || !body.customerId || !body.packageId || !body.eventDate || !body.portions || !body.address || !body.paymentMethod || !body.totalAmount) {
      return res.status(400).json({ success: false, message: 'Semua field order diperlukan' });
    }

    const customer = await prisma.customer.findUnique({ where: { id: body.customerId } });
    if (!customer) {
      return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });
    }

    const pkg = await prisma.package.findUnique({ where: { id: body.packageId } });
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Paket tidak ditemukan' });
    }

    if (body.portions > pkg.stock) {
      return res.status(400).json({ success: false, message: 'Stock paket tidak cukup untuk pesanan ini' });
    }

    const [createdOrder] = await prisma.$transaction([
      prisma.order.create({
        data: {
          orderId: body.orderId.trim(),
          customerId: body.customerId,
          packageId: body.packageId,
          eventDate: new Date(body.eventDate),
          portions: body.portions,
          address: body.address.trim(),
          paymentMethod: body.paymentMethod.trim(),
          totalAmount: body.totalAmount,
          dpAmount: body.dpAmount
        }
      }),
      prisma.package.update({
        where: { id: body.packageId },
        data: { stock: pkg.stock - body.portions }
      })
    ]);

    res.status(201).json({ success: true, message: 'Pesanan berhasil dibuat', data: createdOrder });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Gagal membuat pesanan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

/** BPMN: Konfirmasi dan Kirim Konfirmasi Ke Pelanggan */
router.post('/:id/confirm', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    const newStatus = order.paymentMethod === 'COD' ? 'Menunggu DP' : 'Dikonfirmasi';
    const updated = await prisma.order.update({
      where: { id },
      data: { status: newStatus },
    });

    await notifyCustomerOrderConfirmed({
      customerId: order.customerId,
      orderId: order.id,
      orderCode: order.orderId,
    });

    if (newStatus === 'Menunggu DP') {
      await notifyCustomerOrderStatus({
        customerId: order.customerId,
        orderId: order.id,
        orderCode: order.orderId,
        status: 'Menunggu DP',
      });
    }

    res.json({
      success: true,
      message: 'Pesanan dikonfirmasi. Notifikasi terkirim ke pelanggan.',
      data: updated,
    });
  } catch (error) {
    console.error('Error confirming order:', error);
    res.status(500).json({ success: false, message: 'Gagal mengonfirmasi pesanan' });
  }
});

/** BPMN: Pesanan tidak valid — Hubungi Pelanggan */
router.post('/:id/reject', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    const updated = await prisma.order.update({
      where: { id },
      data: { status: 'Dibatalkan' },
    });

    await notifyCustomerOrderStatus({
      customerId: order.customerId,
      orderId: order.id,
      orderCode: order.orderId,
      status: 'Dibatalkan',
    });

    res.json({
      success: true,
      message: 'Pesanan ditolak. Notifikasi hubungi pelanggan terkirim.',
      data: updated,
    });
  } catch (error) {
    console.error('Error rejecting order:', error);
    res.status(500).json({ success: false, message: 'Gagal menolak pesanan' });
  }
});

router.put('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const body = req.body as UpdateOrderBody;
    if (!id) return res.status(400).json({ success: false, message: 'ID pesanan diperlukan' });

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    const updateData: UpdateOrderBody = {};
    if (body.customerId) updateData.customerId = body.customerId;
    if (body.packageId) updateData.packageId = body.packageId;
    if (body.eventDate) updateData.eventDate = new Date(body.eventDate).toISOString();
    if (body.portions !== undefined) updateData.portions = body.portions;
    if (body.address) updateData.address = body.address.trim();
    if (body.paymentMethod) updateData.paymentMethod = body.paymentMethod.trim();
    if (body.totalAmount !== undefined) updateData.totalAmount = body.totalAmount;
    if (body.dpAmount !== undefined) updateData.dpAmount = body.dpAmount;
    if (body.status) updateData.status = body.status.trim();

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'Minimal ada satu field untuk diperbarui' });
    }

    const updatedOrder = await prisma.order.update({ where: { id }, data: updateData });

    if (body.status && body.status !== order.status) {
      await notifyCustomerOrderStatus({
        customerId: order.customerId,
        orderId: order.id,
        orderCode: order.orderId,
        status: body.status.trim(),
      });
    }

    res.json({ success: true, message: 'Pesanan berhasil diupdate', data: updatedOrder });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ success: false, message: 'Gagal mengupdate pesanan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.delete('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    if (!id) return res.status(400).json({ success: false, message: 'ID pesanan diperlukan' });

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    await prisma.order.delete({ where: { id } });
    res.json({ success: true, message: 'Pesanan berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting order:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus pesanan', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export default router;
