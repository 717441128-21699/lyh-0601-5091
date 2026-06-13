import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';

const router = Router();

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    const { status } = req.query;
    
    let where: any = {};
    if (role === 'USER') {
      where.userId = userId;
    }
    if (status) where.status = status;
    
    const questions = await prisma.question.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        answers: {
          include: { therapist: { select: { id: true, name: true, title: true, avatar: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
    
    res.json(questions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        answers: {
          include: { therapist: { select: { id: true, name: true, title: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
      },
    });
    if (!question) {
      return res.status(404).json({ error: '问题不存在' });
    }
    res.json(question);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { title, content } = req.body;
    
    const question = await prisma.question.create({
      data: {
        userId,
        title,
        content,
      },
    });
    
    res.json(question);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/answer', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { id } = req.params;
    const { content } = req.body;
    
    const answer = await prisma.answer.create({
      data: {
        questionId: id,
        therapistId,
        content,
      },
      include: { therapist: { select: { id: true, name: true, title: true, avatar: true } } },
    });
    
    await prisma.question.update({
      where: { id },
      data: { status: 'ANSWERED' },
    });
    
    const question = await prisma.question.findUnique({ where: { id } });
    if (question) {
      await prisma.notification.create({
        data: {
          userId: question.userId,
          type: 'QUESTION',
          title: '问题已回复',
          content: `您的问题"${question.title}"已收到康复师的回复`,
        },
      });
    }
    
    res.json(answer);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/close', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { id } = req.params;
    
    const question = await prisma.question.findFirst({ where: { id, userId } });
    if (!question) {
      return res.status(404).json({ error: '问题不存在' });
    }
    
    await prisma.question.update({
      where: { id },
      data: { status: 'CLOSED' },
    });
    
    res.json({ message: '问题已关闭' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
