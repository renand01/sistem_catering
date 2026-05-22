import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware, requireRole('admin'));

router.get('/', async (_req, res: Response) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { recipientRole: 'admin' },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        order: { select: { orderId: true, status: true } },
      },
    });
    const unreadCount = await prisma.notification.count({
      where: { recipientRole: 'admin', read: false },
    });
    res.json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    console.error('Error fetching admin notifications:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil notifikasi' });
  }
});

router.patch('/read-all', async (_req, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { recipientRole: 'admin', read: false },
      data: { read: true },
    });
    res.json({ success: true, message: 'Semua notifikasi ditandai dibaca' });
  } catch (error) {
    console.error('Error marking admin notifications read:', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi' });
  }
});

router.patch('/:id/read', async (req, res: Response) => {
  try {
    const { id } = req.params;
    const notification = await prisma.notification.findFirst({
      where: { id, recipientRole: 'admin' },
    });
    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan' });
    }
    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('Error marking notification read:', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi' });
  }
});

export default router;
