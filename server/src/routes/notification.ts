import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { isRead } = req.query;
    
    const where: any = { userId };
    if (isRead !== undefined) {
      where.isRead = isRead === 'true' || isRead === '1';
    }
    
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    
    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    
    res.json({ items: notifications, unreadCount });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/read-all', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
    res.json({ message: '全部已读' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/read', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    res.json({ message: '已读' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
