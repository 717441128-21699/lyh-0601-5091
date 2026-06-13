import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, adminMiddleware } from '../middleware/auth';

const router = Router();

router.get('/overview', authMiddleware, async (req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalTherapists = await prisma.therapist.count();
    const totalPlans = await prisma.rehabPlan.count();
    const activePlans = await prisma.rehabPlan.count({ where: { status: 'ACTIVE' } });
    const pendingPlans = await prisma.rehabPlan.count({ where: { status: 'PENDING' } });
    const todayCheckIns = await prisma.checkIn.count({
      where: {
        checkInTime: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
      },
    });
    const pendingCheckIns = await prisma.checkIn.count({ where: { status: 'PENDING' } });
    const todayAppointments = await prisma.appointment.count({
      where: {
        date: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
          lte: new Date(new Date().setHours(23, 59, 59, 999)),
        },
        status: 'CONFIRMED',
      },
    });
    
    const silverMembers = await prisma.user.count({ where: { memberLevel: 'SILVER' } });
    const goldMembers = await prisma.user.count({ where: { memberLevel: 'GOLD' } });
    
    res.json({
      totalUsers,
      totalTherapists,
      totalPlans,
      activePlans,
      pendingPlans,
      todayCheckIns,
      pendingCheckIns,
      todayAppointments,
      silverMembers,
      goldMembers,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/therapist-schedules', authMiddleware, async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date as string) : new Date();
    
    const schedules = await prisma.therapistSchedule.findMany({
      where: {
        date: {
          gte: new Date(targetDate.setHours(0, 0, 0, 0)),
          lte: new Date(targetDate.setHours(23, 59, 59, 999)),
        },
      },
      include: {
        therapist: { select: { id: true, name: true, title: true, level: true, avatar: true } },
      },
      orderBy: [{ therapistId: 'asc' }, { startTime: 'asc' }],
    });
    
    const grouped: Record<string, any[]> = {};
    schedules.forEach(s => {
      const key = s.therapistId;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(s);
    });
    
    const appointments = await prisma.appointment.findMany({
      where: {
        date: {
          gte: new Date(targetDate.setHours(0, 0, 0, 0)),
          lte: new Date(targetDate.setHours(23, 59, 59, 999)),
        },
      },
      include: {
        therapist: { select: { id: true, name: true } },
        user: { select: { id: true, name: true, phone: true } },
      },
    });
    
    res.json({ schedules: grouped, appointments });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/user-progress-distribution', authMiddleware, async (req, res) => {
  try {
    const activePlans = await prisma.rehabPlan.findMany({
      where: { status: 'ACTIVE' },
      include: { dailyTasks: true },
    });
    
    const distribution = {
      '0-25%': 0,
      '25-50%': 0,
      '50-75%': 0,
      '75-100%': 0,
      '100%': 0,
    };
    
    const userProgress: any[] = [];
    
    activePlans.forEach(plan => {
      const total = plan.dailyTasks.length;
      const completed = plan.dailyTasks.filter(t => t.isCompleted).length;
      const percent = total > 0 ? (completed / total) * 100 : 0;
      
      if (percent === 100) distribution['100%']++;
      else if (percent >= 75) distribution['75-100%']++;
      else if (percent >= 50) distribution['50-75%']++;
      else if (percent >= 25) distribution['25-50%']++;
      else distribution['0-25%']++;
      
      userProgress.push({
        planId: plan.id,
        userId: plan.userId,
        percent: Math.round(percent),
        completed,
        total,
      });
    });
    
    const injuryDistribution = await prisma.medicalHistory.groupBy({
      by: ['injuryType'],
      _count: { injuryType: true },
      orderBy: { _count: { injuryType: 'desc' } },
    });
    
    const checkInTrend: any[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      const dEnd = new Date(d);
      dEnd.setHours(23, 59, 59, 999);
      
      const count = await prisma.checkIn.count({
        where: {
          checkInTime: { gte: d, lte: dEnd },
        },
      });
      checkInTrend.push({
        date: d.toISOString().split('T')[0],
        count,
      });
    }
    
    const lowProgressUsers = userProgress
      .filter(p => p.percent < 30)
      .slice(0, 10);
    
    const lowProgressDetails = await Promise.all(
      lowProgressUsers.map(async (p) => {
        const user = await prisma.user.findUnique({
          where: { id: p.userId },
          select: { id: true, name: true, phone: true, avatar: true, memberLevel: true, continuousDays: true },
        });
        return { ...p, user };
      })
    );
    
    res.json({
      distribution,
      injuryDistribution,
      checkInTrend,
      lowProgressUsers: lowProgressDetails,
      suggestions: generateInterventionSuggestions(distribution, lowProgressDetails),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

function generateInterventionSuggestions(distribution: Record<string, number>, lowProgressUsers: any[]): string[] {
  const suggestions: string[] = [];
  const total = Object.values(distribution).reduce((a, b) => a + b, 0);
  
  if (distribution['0-25%'] > total * 0.3) {
    suggestions.push('约30%用户康复进度低于25%，建议安排康复师主动联系并调整训练方案');
  }
  if (lowProgressUsers.length > 0) {
    const continuousLow = lowProgressUsers.filter(u => (u.user?.continuousDays || 0) < 7);
    if (continuousLow.length > 0) {
      suggestions.push(`${continuousLow.length}位用户连续打卡不足7天，建议推送激励消息和提醒`);
    }
  }
  if (distribution['100%'] > total * 0.2) {
    suggestions.push(`${distribution['100%']}位用户已完成康复计划，建议联系进行满意度回访`);
  }
  if (suggestions.length === 0) {
    suggestions.push('整体康复进度分布正常，请继续保持当前运营策略');
  }
  return suggestions;
}

router.get('/member-stats', authMiddleware, async (req, res) => {
  try {
    const normalCount = await prisma.user.count({ where: { memberLevel: 'NORMAL' } });
    const silverCount = await prisma.user.count({ where: { memberLevel: 'SILVER' } });
    const goldCount = await prisma.user.count({ where: { memberLevel: 'GOLD' } });
    
    const continuousDaysDist = await prisma.user.groupBy({
      by: ['continuousDays'],
      _count: { continuousDays: true },
    });
    
    const daysBucket = {
      '0-7天': 0,
      '8-30天': 0,
      '31-90天': 0,
      '90天以上': 0,
    };
    
    continuousDaysDist.forEach(item => {
      const days = item.continuousDays;
      if (days <= 7) daysBucket['0-7天'] += item._count.continuousDays;
      else if (days <= 30) daysBucket['8-30天'] += item._count.continuousDays;
      else if (days <= 90) daysBucket['31-90天'] += item._count.continuousDays;
      else daysBucket['90天以上'] += item._count.continuousDays;
    });
    
    res.json({
      byLevel: { normal: normalCount, silver: silverCount, gold: goldCount },
      byDays: daysBucket,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
