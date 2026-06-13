import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';

const router = Router();

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const histories = await prisma.medicalHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(histories);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/history', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { injuryType, injuryDate, injuryPart, severity, description, treatmentHistory } = req.body;
    const history = await prisma.medicalHistory.create({
      data: {
        userId,
        injuryType,
        injuryDate: new Date(injuryDate),
        injuryPart,
        severity,
        description,
        treatmentHistory,
      },
    });
    res.json(history);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/history/:id', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { id } = req.params;
    const history = await prisma.medicalHistory.findFirst({ where: { id, userId } });
    if (!history) {
      return res.status(404).json({ error: '记录不存在' });
    }
    const updated = await prisma.medicalHistory.update({
      where: { id },
      data: req.body,
    });
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/history/:id', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { id } = req.params;
    const history = await prisma.medicalHistory.findFirst({ where: { id, userId } });
    if (!history) {
      return res.status(404).json({ error: '记录不存在' });
    }
    await prisma.medicalHistory.delete({ where: { id } });
    res.json({ message: '删除成功' });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/diagnosis', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const diagnoses = await prisma.diagnosis.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json(diagnoses);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/diagnosis', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { hospital, doctor, diagnosisDate, diagnosisContent, prescription, reportImage } = req.body;
    const diagnosis = await prisma.diagnosis.create({
      data: {
        userId,
        hospital,
        doctor,
        diagnosisDate: new Date(diagnosisDate),
        diagnosisContent,
        prescription,
        reportImage,
      },
    });
    res.json(diagnosis);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
