import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';
import { generateRehabPlan } from '../utils/helpers';

const router = Router();

router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { injuryType, severity } = req.body;
    
    const planData = generateRehabPlan(injuryType, severity);
    
    const plan = await prisma.rehabPlan.create({
      data: {
        userId,
        status: 'PENDING',
        startDate: planData.startDate,
        endDate: planData.endDate,
        goals: planData.goals,
        notes: planData.notes,
        dailyTasks: {
          create: planData.dailyTasks.map((task: any) => ({
            dayNumber: task.dayNumber,
            exercises: JSON.stringify(task.exercises),
            reminderTime: task.reminderTime,
          })),
        },
      },
      include: { dailyTasks: true },
    });
    
    await prisma.notification.create({
      data: {
        userId,
        type: 'PLAN',
        title: '康复计划已生成',
        content: `您的${injuryType}康复计划已生成，等待康复师审核`,
      },
    });
    
    res.json({
      ...plan,
      dailyTasks: plan.dailyTasks.map(t => ({
        ...t,
        exercises: JSON.parse(t.exercises || '[]'),
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    let plans;
    if (role === 'THERAPIST' || role === 'ADMIN') {
      const { status } = req.query;
      const where: any = {};
      if (status) where.status = status;
      plans = await prisma.rehabPlan.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, phone: true, avatar: true } },
          therapist: { select: { id: true, name: true, title: true } },
          dailyTasks: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      plans = await prisma.rehabPlan.findMany({
        where: { userId },
        include: {
          therapist: { select: { id: true, name: true, title: true } },
          dailyTasks: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    }
    res.json(plans.map(p => ({
      ...p,
      dailyTasks: p.dailyTasks.map(t => ({
        ...t,
        exercises: JSON.parse(t.exercises || '[]'),
      })),
    })));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const plan = await prisma.rehabPlan.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, phone: true, avatar: true } },
        therapist: { select: { id: true, name: true, title: true, avatar: true } },
        dailyTasks: {
          include: {
            checkIns: true,
          },
        },
      },
    });
    if (!plan) {
      return res.status(404).json({ error: '计划不存在' });
    }
    res.json({
      ...plan,
      dailyTasks: plan.dailyTasks.map(t => ({
        ...t,
        exercises: JSON.parse(t.exercises || '[]'),
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/approve', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { id } = req.params;
    const { feedback } = req.body;
    const plan = await prisma.rehabPlan.update({
      where: { id },
      data: {
        status: 'APPROVED',
        therapistId,
        feedback,
      },
      include: { dailyTasks: true },
    });
    
    await prisma.notification.create({
      data: {
        userId: plan.userId,
        type: 'PLAN',
        title: '康复计划已通过审核',
        content: '您的康复计划已通过审核，现在可以开始训练了',
      },
    });
    
    res.json({
      ...plan,
      dailyTasks: plan.dailyTasks.map(t => ({
        ...t,
        exercises: JSON.parse(t.exercises || '[]'),
      })),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/reject', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { userId: therapistId } = req.user!;
    const { id } = req.params;
    const { feedback } = req.body;
    const plan = await prisma.rehabPlan.update({
      where: { id },
      data: {
        status: 'REJECTED',
        therapistId,
        feedback,
      },
    });
    
    await prisma.notification.create({
      data: {
        userId: plan.userId,
        type: 'PLAN',
        title: '康复计划需要修改',
        content: feedback || '请根据康复师的建议修改康复计划',
      },
    });
    
    res.json(plan);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/activate', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { id } = req.params;
    const plan = await prisma.rehabPlan.findFirst({ where: { id, userId } });
    if (!plan) {
      return res.status(404).json({ error: '计划不存在' });
    }
    if (plan.status !== 'APPROVED') {
      return res.status(400).json({ error: '计划尚未通过审核' });
    }
    const updated = await prisma.rehabPlan.update({
      where: { id },
      data: { status: 'ACTIVE' },
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/task/:taskId/complete', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { taskId } = req.params;
    const { exerciseIndex } = req.body;
    
    const task = await prisma.dailyTask.findUnique({
      where: { id: taskId },
      include: { plan: true },
    });
    
    if (!task || task.plan.userId !== userId) {
      return res.status(404).json({ error: '任务不存在' });
    }
    
    let exercises: any[];
    try {
      exercises = JSON.parse(task.exercises || '[]');
    } catch {
      exercises = [];
    }
    
    exercises = exercises.map((ex, idx) => 
      idx === exerciseIndex ? { ...ex, completed: true } : ex
    );
    
    const allCompleted = exercises.every(ex => ex.completed);
    
    await prisma.dailyTask.update({
      where: { id: taskId },
      data: {
        exercises: JSON.stringify(exercises),
        isCompleted: allCompleted,
      },
    });
    
    res.json({ message: '任务更新成功', allCompleted });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/today/task', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const activePlan = await prisma.rehabPlan.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
      },
      include: {
        dailyTasks: {
          orderBy: { dayNumber: 'asc' },
        },
      },
    });
    
    if (!activePlan) {
      return res.json(null);
    }
    
    const start = new Date(activePlan.startDate);
    const today = new Date();
    const dayDiff = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    
    let todayTask = activePlan.dailyTasks.find(t => t.dayNumber === dayDiff) || 
                      activePlan.dailyTasks.find(t => !t.isCompleted) ||
                      activePlan.dailyTasks[0];
    
    let parsedTask = null;
    if (todayTask) {
      let exercises: any[];
      try {
        exercises = JSON.parse(todayTask.exercises || '[]');
      } catch {
        exercises = [];
      }
      parsedTask = {
        ...todayTask,
        exercises,
      };
    }
    
    res.json({
      plan: { id: activePlan.id, goals: activePlan.goals, notes: activePlan.notes },
      task: parsedTask,
      dayNumber: dayDiff,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
