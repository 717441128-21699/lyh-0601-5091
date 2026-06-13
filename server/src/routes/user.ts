import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    let profile;
    if (role === 'THERAPIST') {
      profile = await prisma.therapist.findUnique({ where: { id: userId } });
    } else {
      profile = await prisma.user.findUnique({ where: { id: userId } });
    }
    if (!profile) {
      return res.status(404).json({ error: '用户不存在' });
    }
    const { password, ...rest } = profile;
    res.json(rest);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/profile', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    const { name, avatar, gender, age, height, weight } = req.body;
    let profile;
    if (role === 'THERAPIST') {
      profile = await prisma.therapist.update({
        where: { id: userId },
        data: { name, avatar },
      });
    } else {
      profile = await prisma.user.update({
        where: { id: userId },
        data: {
          name,
          avatar,
          gender,
          age: age ? parseInt(age) : undefined,
          height: height ? parseFloat(height) : undefined,
          weight: weight ? parseFloat(weight) : undefined,
        },
      });
    }
    const { password, ...rest } = profile;
    res.json(rest);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    const totalCheckIns = await prisma.checkIn.count({ where: { userId } });
    const activePlan = await prisma.rehabPlan.findFirst({
      where: { userId, OR: [{ status: 'ACTIVE' }, { status: 'APPROVED' }] },
      include: { dailyTasks: true },
    });
    const pendingAssessments = await prisma.assessment.count({
      where: { userId, status: 'PENDING' },
    });
    const unreadNotifications = await prisma.notification.count({
      where: { userId, isRead: false },
    });
    res.json({
      memberDays: user.memberDays,
      continuousDays: user.continuousDays,
      totalCheckIns,
      memberLevel: user.memberLevel,
      activePlan: activePlan ? {
        id: activePlan.id,
        totalDays: activePlan.dailyTasks.length,
        completedDays: activePlan.dailyTasks.filter(t => t.isCompleted).length,
      } : null,
      pendingAssessments,
      unreadNotifications,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
