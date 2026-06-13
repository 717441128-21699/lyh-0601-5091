import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../index';
import { generateToken } from '../middleware/auth';
import { Role } from '@prisma/client';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { phone, password, name, role = 'USER', gender, age } = req.body;
    if (!phone || !password || !name) {
      return res.status(400).json({ error: '手机号、密码和姓名不能为空' });
    }
    const existing = await prisma.user.findUnique({ where: { phone } });
    const existingTherapist = await prisma.therapist.findUnique({ where: { phone } });
    if (existing || existingTherapist) {
      return res.status(400).json({ error: '该手机号已注册' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    
    let user;
    if (role === 'THERAPIST') {
      user = await prisma.therapist.create({
        data: {
          phone,
          password: hashedPassword,
          name,
          title: '初级康复师',
          specialty: '运动损伤康复',
          level: 'JUNIOR',
        },
      });
    } else {
      user = await prisma.user.create({
        data: {
          phone,
          password: hashedPassword,
          name,
          gender,
          age: age ? parseInt(age) : undefined,
          role: role as Role,
        },
      });
    }
    const token = generateToken({ userId: user.id, role });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ error: '手机号和密码不能为空' });
    }
    
    let user: any = await prisma.user.findUnique({ where: { phone } });
    let role = user?.role || 'USER';
    
    if (!user) {
      user = await prisma.therapist.findUnique({ where: { phone } });
      role = 'THERAPIST';
    }
    
    if (!user) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }
    const token = generateToken({ userId: user.id, role });
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        avatar: user.avatar,
        role,
        memberLevel: user.memberLevel,
        title: user.title,
        level: user.level,
        specialty: user.specialty,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
