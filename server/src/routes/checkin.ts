import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';
import { analyzeExerciseForm } from '../utils/helpers';

const router = Router();

const parsePhotos = (photos: string): string[] => {
  try {
    return JSON.parse(photos || '[]');
  } catch {
    return [];
  }
};

const parseWithPhotos = (checkIn: any) => ({
  ...checkIn,
  photos: parsePhotos(checkIn.photos),
  task: checkIn.task ? {
    ...checkIn.task,
    exercises: (() => {
      try { return JSON.parse(checkIn.task.exercises || '[]'); }
      catch { return []; }
    })(),
  } : undefined,
});

router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { taskId, photos } = req.body;
    
    const task = await prisma.dailyTask.findUnique({
      where: { id: taskId },
      include: { plan: true },
    });
    
    if (!task || task.plan.userId !== userId) {
      return res.status(404).json({ error: '任务不存在' });
    }
    
    const analysis = analyzeExerciseForm(photos?.length || 0);
    
    const checkIn = await prisma.checkIn.create({
      data: {
        userId,
        taskId,
        photos: JSON.stringify(photos || []),
        status: 'PENDING',
        autoAnalysis: analysis.analysis,
        correctionTip: analysis.tips,
      },
    });
    
    const today = new Date();
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user) {
      let newContinuousDays = user.continuousDays;
      if (user.lastCheckIn) {
        const lastDate = new Date(user.lastCheckIn);
        const diffDays = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) {
          newContinuousDays = user.continuousDays;
        } else if (diffDays === 1) {
          newContinuousDays = user.continuousDays + 1;
        } else {
          newContinuousDays = 1;
        }
      } else {
        newContinuousDays = 1;
      }
      
      await prisma.user.update({
        where: { id: userId },
        data: {
          lastCheckIn: today,
          continuousDays: newContinuousDays,
          memberDays: { increment: 1 },
        },
      });
    }
    
    res.json(parseWithPhotos(checkIn));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 20;
    
    let where: any = {};
    if (role === 'USER') {
      where.userId = userId;
    }
    
    const checkIns = await prisma.checkIn.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        task: { include: { plan: true } },
        reviews: {
          include: { therapist: { select: { id: true, name: true, title: true } } },
        },
      },
      orderBy: { checkInTime: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
    
    const total = await prisma.checkIn.count({ where });
    res.json({ 
      items: checkIns.map(parseWithPhotos), 
      total, 
      page, 
      pageSize 
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const checkIn = await prisma.checkIn.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        task: { include: { plan: true } },
        reviews: {
          include: { therapist: { select: { id: true, name: true, title: true, avatar: true } } },
        },
      },
    });
    if (!checkIn) {
      return res.status(404).json({ error: '打卡记录不存在' });
    }
    res.json(parseWithPhotos(checkIn));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/review', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { id } = req.params;
    const { reviewContent, correctionTip, approve } = req.body;
    
    const review = await prisma.checkInReview.create({
      data: {
        checkInId: id,
        therapistId,
        reviewContent,
        correctionTip,
      },
    });
    
    await prisma.checkIn.update({
      where: { id },
      data: {
        status: approve ? 'APPROVED' : 'NEEDS_CORRECTION',
      },
    });
    
    const checkIn = await prisma.checkIn.findUnique({ where: { id } });
    if (checkIn) {
      await prisma.notification.create({
        data: {
          userId: checkIn.userId,
          type: 'CHECKIN',
          title: approve ? '打卡已通过审核' : '打卡需要纠正',
          content: correctionTip || reviewContent,
        },
      });
    }
    
    res.json(review);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
