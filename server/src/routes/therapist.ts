import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';

const router = Router();

router.get('/list', async (req, res) => {
  try {
    const { level, specialty } = req.query;
    const where: any = {};
    if (level) where.level = level;
    if (specialty) where.specialty = { contains: specialty as string };
    
    const therapists = await prisma.therapist.findMany({
      where,
      include: { schedules: true },
      orderBy: { rating: 'desc' },
    });
    res.json(therapists.map(({ password, ...rest }) => rest));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const therapist = await prisma.therapist.findUnique({
      where: { id },
      include: { schedules: { orderBy: { date: 'asc' } } },
    });
    if (!therapist) {
      return res.status(404).json({ error: '康复师不存在' });
    }
    const { password, ...rest } = therapist;
    res.json(rest);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/schedule/list', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const schedules = await prisma.therapistSchedule.findMany({
      where: { therapistId },
      orderBy: { date: 'asc' },
    });
    res.json(schedules);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/schedule', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { date, startTime, endTime } = req.body;
    
    const schedule = await prisma.therapistSchedule.create({
      data: {
        therapistId,
        date: new Date(date),
        startTime,
        endTime,
      },
    });
    res.json(schedule);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/schedule/batch', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { schedules } = req.body;
    
    const created = await Promise.all(
      schedules.map((s: any) =>
        prisma.therapistSchedule.create({
          data: {
            therapistId,
            date: new Date(s.date),
            startTime: s.startTime,
            endTime: s.endTime,
          },
        })
      )
    );
    res.json(created);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/schedule/:id', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { id } = req.params;
    
    const schedule = await prisma.therapistSchedule.findFirst({
      where: { id, therapistId },
    });
    if (!schedule) {
      return res.status(404).json({ error: '排班记录不存在' });
    }
    
    await prisma.therapistSchedule.delete({ where: { id } });
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/patients/list', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const plans = await prisma.rehabPlan.findMany({
      where: { therapistId },
      include: {
        user: { select: { id: true, name: true, phone: true, avatar: true, memberLevel: true } },
        dailyTasks: true,
      },
      distinct: ['userId'],
    });
    
    const patients = plans.map(plan => ({
      user: plan.user,
      plan: {
        id: plan.id,
        status: plan.status,
        goals: plan.goals,
        totalDays: plan.dailyTasks.length,
        completedDays: plan.dailyTasks.filter(t => t.isCompleted).length,
        startDate: plan.startDate,
      },
    }));
    
    res.json(patients);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
