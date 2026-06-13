import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化种子数据...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  const admin = await prisma.user.upsert({
    where: { phone: '13800000000' },
    update: {},
    create: {
      phone: '13800000000',
      password: hashedPassword,
      name: '系统管理员',
      role: 'ADMIN',
      memberLevel: 'GOLD',
      memberDays: 365,
      continuousDays: 100,
    },
  });
  console.log('创建管理员:', admin.name);

  const therapists = await Promise.all([
    prisma.therapist.upsert({
      where: { phone: '13900000001' },
      update: {},
      create: {
        phone: '13900000001',
        password: hashedPassword,
        name: '张医生',
        title: '首席康复专家',
        specialty: '膝关节损伤、运动损伤术后康复',
        level: 'EXPERT',
        rating: 4.9,
        reviewCount: 328,
        description: '从事康复医学临床工作15年，擅长运动损伤康复治疗',
      },
    }),
    prisma.therapist.upsert({
      where: { phone: '13900000002' },
      update: {},
      create: {
        phone: '13900000002',
        password: hashedPassword,
        name: '李医生',
        title: '资深康复师',
        specialty: '肩关节损伤、颈肩腰腿痛',
        level: 'SENIOR',
        rating: 4.8,
        reviewCount: 215,
        description: '10年康复临床经验，擅长物理治疗和运动训练',
      },
    }),
    prisma.therapist.upsert({
      where: { phone: '13900000003' },
      update: {},
      create: {
        phone: '13900000003',
        password: hashedPassword,
        name: '王医生',
        title: '康复治疗师',
        specialty: '踝关节损伤、肌肉拉伤康复',
        level: 'JUNIOR',
        rating: 4.6,
        reviewCount: 98,
        description: '专注运动损伤康复5年，帮助大量患者重返运动',
      },
    }),
  ]);
  console.log('创建康复师:', therapists.map(t => t.name).join(', '));

  const users = await Promise.all([
    prisma.user.upsert({
      where: { phone: '13800000001' },
      update: {},
      create: {
        phone: '13800000001',
        password: hashedPassword,
        name: '陈小明',
        gender: '男',
        age: 28,
        height: 175,
        weight: 70,
        role: 'USER',
        memberLevel: 'NORMAL',
        memberDays: 15,
        continuousDays: 8,
      },
    }),
    prisma.user.upsert({
      where: { phone: '13800000002' },
      update: {},
      create: {
        phone: '13800000002',
        password: hashedPassword,
        name: '李雪梅',
        gender: '女',
        age: 35,
        height: 165,
        weight: 55,
        role: 'USER',
        memberLevel: 'SILVER',
        memberDays: 45,
        continuousDays: 38,
      },
    }),
    prisma.user.upsert({
      where: { phone: '13800000003' },
      update: {},
      create: {
        phone: '13800000003',
        password: hashedPassword,
        name: '王大力',
        gender: '男',
        age: 42,
        height: 180,
        weight: 82,
        role: 'USER',
        memberLevel: 'GOLD',
        memberDays: 120,
        continuousDays: 95,
      },
    }),
  ]);
  console.log('创建用户:', users.map(u => u.name).join(', '));

  const medicalHistories = await Promise.all([
    prisma.medicalHistory.create({
      data: {
        userId: users[0].id,
        injuryType: '膝关节损伤',
        injuryDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        injuryPart: '左膝关节',
        severity: '中度',
        description: '跑步时不慎扭伤左膝，出现肿胀和疼痛',
        treatmentHistory: '医院急诊处理，冰敷包扎，建议康复训练',
      },
    }),
    prisma.medicalHistory.create({
      data: {
        userId: users[1].id,
        injuryType: '肩关节损伤',
        injuryDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        injuryPart: '右肩关节',
        severity: '轻度',
        description: '打羽毛球过度运动导致肩部疼痛，抬臂受限',
        treatmentHistory: '物理治疗2周，症状有所缓解',
      },
    }),
    prisma.medicalHistory.create({
      data: {
        userId: users[2].id,
        injuryType: '腰部损伤',
        injuryDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        injuryPart: '腰椎',
        severity: '中度',
        description: '搬重物时腰扭伤，伴下肢放射痛',
        treatmentHistory: '腰椎MRI示L4/L5椎间盘突出，保守治疗中',
      },
    }),
  ]);
  console.log('创建伤病史:', medicalHistories.length, '条');

  await prisma.diagnosis.createMany({
    data: [
      {
        userId: users[0].id,
        hospital: '北京运动医学医院',
        doctor: '刘主任',
        diagnosisDate: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        diagnosisContent: '左膝前交叉韧带轻度损伤，内侧半月板后角退变，关节腔少量积液',
        prescription: '1. 休息制动2周；2. 口服消炎镇痛药；3. 康复训练：股四头肌等长收缩练习',
      },
      {
        userId: users[1].id,
        hospital: '上海康复医院',
        doctor: '周医生',
        diagnosisDate: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000),
        diagnosisContent: '右肩袖肌腱炎，肩峰下撞击综合征',
        prescription: '1. 避免过顶运动；2. 物理因子治疗；3. 功能锻炼：钟摆运动、爬墙练习',
      },
    ],
  });
  console.log('创建诊断报告完成');

  const schedules = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    for (const therapist of therapists) {
      schedules.push(
        prisma.therapistSchedule.create({
          data: {
            therapistId: therapist.id,
            date,
            startTime: '09:00',
            endTime: '10:00',
          },
        }),
        prisma.therapistSchedule.create({
          data: {
            therapistId: therapist.id,
            date,
            startTime: '14:00',
            endTime: '15:00',
          },
        })
      );
    }
  }
  await Promise.all(schedules);
  console.log('创建康复师排班完成');

  const rehabPlan = await prisma.rehabPlan.create({
    data: {
      userId: users[0].id,
      therapistId: therapists[0].id,
      status: 'ACTIVE',
      startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      endDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000),
      goals: '4周内恢复左膝关节正常活动度，增强股四头肌力量，恢复日常运动能力',
      notes: '左膝前交叉韧带轻度损伤康复计划，循序渐进，避免剧烈运动',
      feedback: '方案合理，建议严格按照训练计划执行，如有不适及时反馈',
    },
  });

  const exercises = [
    { name: '直腿抬高', sets: 3, reps: 15, duration: '10分钟', description: '仰卧位，伸直膝关节缓慢抬高下肢至30度' },
    { name: '靠墙静蹲', sets: 3, reps: 1, duration: '30秒/组', description: '背部靠墙，屈膝约45度保持静止' },
    { name: '踝泵运动', sets: 4, reps: 20, duration: '5分钟', description: '踝关节做屈伸环绕运动，促进血液循环' },
  ];

  for (let i = 1; i <= 28; i++) {
    await prisma.dailyTask.create({
      data: {
        planId: rehabPlan.id,
        dayNumber: i,
        exercises: JSON.stringify(exercises.map(e => ({ ...e, completed: i <= 10 }))),
        isCompleted: i <= 10,
      },
    });
  }
  console.log('创建康复计划和日常任务完成');

  const task8 = await prisma.dailyTask.findFirst({ where: { planId: rehabPlan.id, dayNumber: 8 } });
  const task9 = await prisma.dailyTask.findFirst({ where: { planId: rehabPlan.id, dayNumber: 9 } });
  const task10 = await prisma.dailyTask.findFirst({ where: { planId: rehabPlan.id, dayNumber: 10 } });

  await prisma.checkIn.createMany({
    data: [
      {
        userId: users[0].id,
        taskId: task8!.id,
        photos: JSON.stringify(['photo1.jpg', 'photo2.jpg']),
        status: 'APPROVED',
        autoAnalysis: '动作执行标准，关节角度控制良好',
        correctionTip: '继续保持，注意呼吸节奏',
        checkInTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        userId: users[0].id,
        taskId: task9!.id,
        photos: JSON.stringify(['photo3.jpg']),
        status: 'NEEDS_CORRECTION',
        autoAnalysis: '靠墙静蹲时膝关节角度偏大',
        correctionTip: '建议减小屈膝角度至30度左右，避免膝关节压力过大',
        checkInTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
      {
        userId: users[0].id,
        taskId: task10!.id,
        photos: JSON.stringify(['photo4.jpg', 'photo5.jpg']),
        status: 'PENDING',
        autoAnalysis: '待康复师审核动作规范性',
        checkInTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    ],
  });
  console.log('创建打卡记录完成');

  await prisma.assessment.create({
    data: {
      userId: users[0].id,
      planId: rehabPlan.id,
      status: 'COMPLETED',
      assessmentDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      painLevel: 2,
      mobilityScore: 75,
      strengthScore: 70,
      notes: '第一周训练完成良好，疼痛明显减轻',
      suggestions: '继续保持训练，可以适当增加靠墙静蹲的保持时间',
    },
  });
  console.log('创建评估记录完成');

  const question = await prisma.question.create({
    data: {
      userId: users[0].id,
      title: '训练后膝盖轻微酸痛正常吗？',
      content: '我按照计划训练后，膝盖会有轻微酸痛，大约持续1-2小时，这种情况正常吗？需要减少训练量吗？',
      status: 'ANSWERED',
    },
  });

  await prisma.answer.create({
    data: {
      questionId: question.id,
      therapistId: therapists[0].id,
      content: '训练后出现轻微酸痛是正常现象，这是肌肉适应训练的表现。如果酸痛在24小时内自行缓解，无需担心。建议训练后进行5-10分钟的拉伸放松，可以有效减轻酸痛。如果疼痛加剧或持续超过48小时，请及时减少训练量或联系我。',
    },
  });
  console.log('创建问答记录完成');

  await prisma.appointment.create({
    data: {
      userId: users[0].id,
      therapistId: therapists[0].id,
      date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      startTime: '09:00',
      endTime: '10:00',
      status: 'CONFIRMED',
      meetingUrl: 'https://meeting.example.com/room/abc123def456',
      notes: '第一阶段评估后视频指导',
    },
  });
  console.log('创建视频预约完成');

  await prisma.notification.createMany({
    data: [
      {
        userId: users[0].id,
        type: 'PLAN',
        title: '康复计划已通过审核',
        content: '您的膝关节康复计划已通过张医生审核，可以开始训练了',
      },
      {
        userId: users[0].id,
        type: 'REMINDER',
        title: '今日训练提醒',
        content: '记得完成今天的康复训练，坚持就是胜利！',
      },
    ],
  });

  await prisma.memberUpgradeLog.createMany({
    data: [
      {
        userId: users[1].id,
        fromLevel: 'NORMAL',
        toLevel: 'SILVER',
        reason: '连续打卡满30天自动升级',
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      },
      {
        userId: users[2].id,
        fromLevel: 'SILVER',
        toLevel: 'GOLD',
        reason: '购买金卡会员套餐',
        createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      },
    ],
  });
  console.log('创建会员升级记录完成');

  console.log('\n✅ 种子数据初始化完成！');
  console.log('\n测试账号：');
  console.log('  管理员: 13800000000 / 123456');
  console.log('  康复师(张专家): 13900000001 / 123456');
  console.log('  康复师(李医生): 13900000002 / 123456');
  console.log('  用户(陈小明): 13800000001 / 123456 (膝关节损伤)');
  console.log('  用户(李雪梅): 13800000002 / 123456 (肩关节损伤)');
  console.log('  用户(王大力): 13800000003 / 123456 (腰部损伤)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
