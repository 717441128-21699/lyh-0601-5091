import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';
import { generateMeetingUrl } from '../utils/helpers';

const router = Router();

router.post('/book', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { therapistId, preferredDate, preferredTime, notes } = req.body;
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    let matchedTherapistId = therapistId;
    let matchedSchedule = null;
    const preferredDateObj = new Date(preferredDate);
    
    if (!matchedTherapistId) {
      const availableSchedules = await prisma.therapistSchedule.findMany({
        where: {
          date: {
            gte: new Date(preferredDateObj.setHours(0, 0, 0, 0)),
            lte: new Date(preferredDateObj.setHours(23, 59, 59, 999)),
          },
          isAvailable: true,
        },
        include: { therapist: true },
      });
      
      let candidates = availableSchedules;
      
      if (user.memberLevel === 'GOLD' || user.memberLevel === 'SILVER') {
        const senior = availableSchedules.filter(s => s.therapist.level === 'EXPERT' || s.therapist.level === 'SENIOR');
        if (senior.length > 0) candidates = senior;
      }
      
      if (candidates.length === 0 && availableSchedules.length > 0) {
        candidates = availableSchedules;
      }
      
      if (candidates.length === 0) {
        return res.status(400).json({ error: '所选日期暂无空闲康复师，请选择其他日期' });
      }
      
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      matchedTherapistId = chosen.therapistId;
      matchedSchedule = chosen;
    } else {
      matchedSchedule = await prisma.therapistSchedule.findFirst({
        where: {
          therapistId: matchedTherapistId,
          date: {
            gte: new Date(preferredDateObj.setHours(0, 0, 0, 0)),
            lte: new Date(preferredDateObj.setHours(23, 59, 59, 999)),
          },
          isAvailable: true,
        },
      });
    }
    
    const [startTime, endTime] = preferredTime ? preferredTime.split('-') : 
      [matchedSchedule?.startTime || '10:00', matchedSchedule?.endTime || '11:00'];
    
    const appointment = await prisma.appointment.create({
      data: {
        userId,
        therapistId: matchedTherapistId,
        scheduleId: matchedSchedule?.id,
        date: new Date(preferredDate),
        startTime,
        endTime,
        status: 'CONFIRMED',
        meetingUrl: generateMeetingUrl(),
        notes,
      },
      include: {
        therapist: { select: { id: true, name: true, title: true, avatar: true } },
      },
    });
    
    if (matchedSchedule) {
      await prisma.therapistSchedule.update({
        where: { id: matchedSchedule.id },
        data: { isAvailable: false },
      });
    }
    
    await prisma.notification.create({
      data: {
        userId,
        type: 'APPOINTMENT',
        title: '视频预约成功',
        content: `您已成功预约${appointment.therapist.name}的一对一视频指导，请准时参加`,
      },
    });
    
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    const { status } = req.query;
    
    let where: any = {};
    if (role === 'THERAPIST') {
      where.therapistId = userId;
    } else {
      where.userId = userId;
    }
    if (status) where.status = status;
    
    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, phone: true, avatar: true } },
        therapist: { select: { id: true, name: true, title: true, avatar: true } },
      },
      orderBy: { date: 'desc' },
    });
    
    res.json(appointments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, phone: true, avatar: true } },
        therapist: { select: { id: true, name: true, title: true, specialty: true, avatar: true } },
      },
    });
    if (!appointment) {
      return res.status(404).json({ error: '预约不存在' });
    }
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/complete', authMiddleware, therapistMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { summary } = req.body;
    const appointment = await prisma.appointment.update({
      where: { id },
      data: {
        status: 'COMPLETED',
        summary,
      },
    });
    
    await prisma.notification.create({
      data: {
        userId: appointment.userId,
        type: 'APPOINTMENT',
        title: '视频指导已完成',
        content: summary || '请按照康复师的指导继续进行康复训练',
      },
    });
    
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const appointment = await prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
    
    if (appointment.scheduleId) {
      await prisma.therapistSchedule.update({
        where: { id: appointment.scheduleId },
        data: { isAvailable: true },
      });
    }
    
    res.json(appointment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/slots/available', async (req, res) => {
  try {
    const { date, therapistId } = req.query;
    const targetDate = new Date(date as string);
    
    const where: any = {
      date: {
        gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        lte: new Date(targetDate.setHours(23, 59, 59, 999)),
      },
      isAvailable: true,
    };
    if (therapistId) where.therapistId = therapistId;
    
    const slots = await prisma.therapistSchedule.findMany({
      where,
      include: { therapist: { select: { id: true, name: true, title: true, level: true, rating: true } } },
    });
    
    res.json(slots);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
