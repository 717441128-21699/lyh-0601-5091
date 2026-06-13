import { Router } from 'express';
import { prisma } from '../index';
import { authMiddleware } from '../middleware/auth';
import { calculateMemberProgress } from '../utils/helpers';
import { MemberLevel } from '@prisma/client';

const router = Router();

router.get('/info', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    const progress = calculateMemberProgress(user.continuousDays, user.memberLevel);
    const upgradeLogs = await prisma.memberUpgradeLog.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    
    const benefits: Record<string, string[]> = {
      NORMAL: ['基础康复计划', '每周1次免费视频指导', '标准康复师匹配'],
      SILVER: ['无限次视频指导', '优先匹配资深康复师', '专属客服支持', '康复资料免费下载'],
      GOLD: ['无限次视频指导', '优先匹配专家级康复师', '1对1专属康复顾问', '免费复查评估', '全套康复资料包'],
    };
    
    res.json({
      currentLevel: user.memberLevel,
      continuousDays: user.continuousDays,
      memberDays: user.memberDays,
      progress,
      benefits: benefits[user.memberLevel],
      upgradeLogs,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/upgrade', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.user!;
    const { targetLevel, paymentId } = req.body;
    
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }
    
    const fromLevel = user.memberLevel;
    const toLevel = targetLevel as MemberLevel;
    
    const levelOrder = ['NORMAL', 'SILVER', 'GOLD'];
    if (levelOrder.indexOf(toLevel) <= levelOrder.indexOf(fromLevel)) {
      return res.status(400).json({ error: '不能降级或升级到相同等级' });
    }
    
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { memberLevel: toLevel },
    });
    
    await prisma.memberUpgradeLog.create({
      data: {
        userId,
        fromLevel,
        toLevel,
        reason: paymentId ? '付费升级' : '连续打卡升级',
      },
    });
    
    await prisma.notification.create({
      data: {
        userId,
        type: 'MEMBER',
        title: '会员升级成功',
        content: `恭喜您已升级为${toLevel === 'SILVER' ? '银卡' : '金卡'}会员，享受更多专属权益`,
      },
    });
    
    res.json({
      memberLevel: updated.memberLevel,
      message: '升级成功',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/packages', async (req, res) => {
  res.json([
    {
      id: 'silver_monthly',
      name: '银卡会员 - 月度',
      level: 'SILVER',
      price: 99,
      duration: '1个月',
      benefits: ['无限次视频指导', '优先匹配资深康复师', '专属客服支持'],
      originalPrice: 199,
    },
    {
      id: 'silver_quarterly',
      name: '银卡会员 - 季度',
      level: 'SILVER',
      price: 259,
      duration: '3个月',
      benefits: ['无限次视频指导', '优先匹配资深康复师', '专属客服支持', '康复资料免费下载'],
      originalPrice: 597,
    },
    {
      id: 'gold_monthly',
      name: '金卡会员 - 月度',
      level: 'GOLD',
      price: 299,
      duration: '1个月',
      benefits: ['无限次视频指导', '优先匹配专家级康复师', '1对1专属康复顾问', '免费复查评估'],
      originalPrice: 599,
    },
    {
      id: 'gold_annual',
      name: '金卡会员 - 年度',
      level: 'GOLD',
      price: 2999,
      duration: '12个月',
      benefits: ['无限次视频指导', '优先匹配专家级康复师', '1对1专属康复顾问', '免费复查评估', '全套康复资料包'],
      originalPrice: 7188,
    },
  ]);
});

export default router;
