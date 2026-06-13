import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware, therapistMiddleware } from '../middleware/auth';
import { generateRehabPlan } from '../utils/helpers';

const router = Router();

router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { userId, role } = req.user!;
    let where: any = {};
    if (role === 'USER') {
      where.userId = userId;
    }
    const assessments = await prisma.assessment.findMany({
      where,
      include: {
        user: { select: { id: true, name: true, avatar: true } },
        plan: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(assessments);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { planId, painLevel, mobilityScore, strengthScore, notes } = req.body;
    
    const assessment = await prisma.assessment.updateMany({
      where: {
        userId,
        planId,
        status: 'PENDING',
      },
      data: {
        status: 'COMPLETED',
        assessmentDate: new Date(),
        painLevel: parseInt(painLevel),
        mobilityScore: parseInt(mobilityScore),
        strengthScore: parseInt(strengthScore),
        notes,
      },
    });
    
    if (assessment.count === 0) {
      const newAssessment = await prisma.assessment.create({
        data: {
          userId,
          planId,
          status: 'COMPLETED',
          assessmentDate: new Date(),
          painLevel: parseInt(painLevel),
          mobilityScore: parseInt(mobilityScore),
          strengthScore: parseInt(strengthScore),
          notes,
          suggestions: generateAssessmentSuggestions(parseInt(painLevel), parseInt(mobilityScore), parseInt(strengthScore)),
        },
      });
      
      await adjustRehabPlan(planId, parseInt(painLevel), parseInt(mobilityScore), parseInt(strengthScore));
      
      await prisma.notification.create({
        data: {
          userId,
          type: 'ASSESSMENT',
          title: '阶段评估已完成',
          content: '您的康复方案已根据评估结果动态调整',
        },
      });
      
      return res.json(newAssessment);
    }
    
    const updated = await prisma.assessment.findFirst({
      where: { userId, planId, status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' },
    });
    
    if (updated) {
      await prisma.assessment.update({
        where: { id: updated.id },
        data: {
          suggestions: generateAssessmentSuggestions(parseInt(painLevel), parseInt(mobilityScore), parseInt(strengthScore)),
        },
      });
      await adjustRehabPlan(planId, parseInt(painLevel), parseInt(mobilityScore), parseInt(strengthScore));
    }
    
    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

function generateAssessmentSuggestions(pain: number, mobility: number, strength: number): string {
  const suggestions = [];
  if (pain >= 5) {
    suggestions.push('疼痛评分较高，建议减少训练强度并增加冷敷或热敷护理');
  }
  if (mobility < 60) {
    suggestions.push('关节活动度有待提升，建议增加关节活动度训练时间');
  }
  if (strength < 60) {
    suggestions.push('肌肉力量评分偏低，建议增加抗阻训练的组数和重量');
  }
  if (suggestions.length === 0) {
    suggestions.push('各项指标良好，请继续保持当前训练强度，注意劳逸结合');
  }
  return suggestions.join('；');
}

async function adjustRehabPlan(planId: string, pain: number, mobility: number, strength: number) {
  const avgScore = (mobility + strength) / 2;
  const plan = await prisma.rehabPlan.findUnique({
    where: { id: planId },
    include: { dailyTasks: true },
  });
  if (!plan) return;
  
  const adjustmentFactor = avgScore >= 80 ? 1.2 : avgScore >= 60 ? 1.0 : 0.8;
  const lastTasks = plan.dailyTasks.slice(-7);
  
  for (const task of lastTasks) {
    let exercises: any[];
    try {
      exercises = JSON.parse(task.exercises || '[]');
    } catch {
      exercises = [];
    }
    exercises = exercises.map(ex => ({
      ...ex,
      reps: Math.max(5, Math.round(ex.reps * adjustmentFactor)),
      sets: Math.max(2, Math.round(ex.sets * adjustmentFactor)),
    }));
    await prisma.dailyTask.update({
      where: { id: task.id },
      data: { exercises: JSON.stringify(exercises) },
    });
  }
}

router.post('/:id/force', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { planId } = req.body;
    const assessment = await prisma.assessment.create({
      data: {
        userId,
        planId,
        status: 'PENDING',
      },
    });
    
    await prisma.notification.create({
      data: {
        userId,
        type: 'ASSESSMENT',
        title: '阶段评估提醒',
        content: '您的两周评估周期已到，请及时完成阶段评估',
      },
    });
    
    res.json(assessment);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/check-periodic', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const activePlan = await prisma.rehabPlan.findFirst({
      where: { userId, status: 'ACTIVE' },
      include: { dailyTasks: true },
    });
    
    if (!activePlan) {
      return res.json({ needAssessment: false });
    }
    
    const completedTasks = activePlan.dailyTasks.filter(t => t.isCompleted);
    const assessmentCount = await prisma.assessment.count({
      where: { planId: activePlan.id },
    });
    
    const expectedAssessments = Math.floor(completedTasks.length / 14);
    const needAssessment = expectedAssessments > assessmentCount;
    
    if (needAssessment) {
      const pending = await prisma.assessment.findFirst({
        where: { planId: activePlan.id, status: 'PENDING' },
      });
      if (!pending) {
        await prisma.assessment.create({
          data: {
            userId,
            planId: activePlan.id,
            status: 'PENDING',
          },
        });
      }
    }
    
    res.json({
      needAssessment,
      completedDays: completedTasks.length,
      currentAssessments: assessmentCount,
      nextAssessmentIn: 14 - (completedTasks.length % 14),
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
