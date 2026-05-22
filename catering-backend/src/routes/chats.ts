import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import authMiddleware from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();
const prisma = new PrismaClient();

router.use(authMiddleware, requireRole('admin'));

router.get('/', async (req: Request, res: Response) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      orderBy: { createdAt: 'desc' },
      include: { customer: true }
    });

    const chatsMap = new Map<string, any>();
    for (const msg of messages) {
      if (!chatsMap.has(msg.customerId)) {
        chatsMap.set(msg.customerId, {
          customerId: msg.customerId,
          name: msg.customer.name,
          lastMessage: msg.message,
          time: msg.createdAt.toISOString(),
          unread: 0,
          avatar: msg.customer.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
        });
      }
    }

    res.json({ success: true, data: Array.from(chatsMap.values()) });
  } catch (error) {
    console.error('Error fetching chats:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil daftar chat', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.get('/:customerId/messages', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    if (!customerId) return res.status(400).json({ success: false, message: 'Customer ID diperlukan' });

    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });

    const messages = await prisma.chatMessage.findMany({
      where: { customerId },
      orderBy: { createdAt: 'asc' }
    });

    res.json({ success: true, data: messages });
  } catch (error) {
    console.error('Error fetching chat messages:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil pesan chat', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

router.post('/:customerId/messages', async (req: Request, res: Response) => {
  try {
    const { customerId } = req.params;
    const { sender, message } = req.body as { sender?: string; message?: string };

    if (!customerId) return res.status(400).json({ success: false, message: 'Customer ID diperlukan' });
    if (!message || message.trim() === '') return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong' });

    const customer = await prisma.customer.findUnique({ where: { id: customerId } });
    if (!customer) return res.status(404).json({ success: false, message: 'Pelanggan tidak ditemukan' });

    const chatMessage = await prisma.chatMessage.create({
      data: {
        customerId,
        sender: sender === 'customer' ? 'customer' : 'admin',
        message: message.trim()
      }
    });

    res.status(201).json({ success: true, message: 'Pesan chat berhasil dikirim', data: chatMessage });
  } catch (error) {
    console.error('Error creating chat message:', error);
    res.status(500).json({ success: false, message: 'Gagal mengirim pesan chat', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

export default router;
