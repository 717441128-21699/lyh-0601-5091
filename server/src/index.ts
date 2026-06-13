import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import medicalRoutes from './routes/medical';
import planRoutes from './routes/plan';
import checkinRoutes from './routes/checkin';
import assessmentRoutes from './routes/assessment';
import therapistRoutes from './routes/therapist';
import appointmentRoutes from './routes/appointment';
import memberRoutes from './routes/member';
import questionRoutes from './routes/question';
import dashboardRoutes from './routes/dashboard';
import notificationRoutes from './routes/notification';

export const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 4000;

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadDir));

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: '运动康复管理系统API服务正常运行' });
});

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/medical', medicalRoutes);
app.use('/api/plan', planRoutes);
app.use('/api/checkin', checkinRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/therapist', therapistRoutes);
app.use('/api/appointment', appointmentRoutes);
app.use('/api/member', memberRoutes);
app.use('/api/question', questionRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/notification', notificationRoutes);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

async function main() {
  await prisma.$connect();
  console.log('数据库连接成功');
  app.listen(PORT, () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

export default app;
