import { v4 as uuidv4 } from 'uuid';

export const generateMeetingUrl = (): string => {
  const roomId = uuidv4().replace(/-/g, '').substring(0, 12);
  return `https://meeting.example.com/room/${roomId}`;
};

export const analyzeExerciseForm = (photoCount: number): { analysis: string; tips: string } => {
  const analyses = [
    '动作整体规范性良好，关节角度控制得当',
    '动作基本正确，注意身体核心保持稳定',
    '动作执行中存在轻微偏差，需加强肌肉控制',
    '动作幅度不够，建议适当增加活动范围',
  ];
  const tips = [
    '继续保持当前动作标准，注意呼吸节奏',
    '建议在下一次练习中放慢速度，感受肌肉发力',
    '可以尝试对着镜子练习，观察动作对称性',
    '适当延长每组动作的保持时间，增强效果',
  ];
  const idx = Math.floor(Math.random() * analyses.length);
  return {
    analysis: analyses[idx],
    tips: tips[idx],
  };
};

export const generateRehabPlan = (injuryType: string, severity: string): any => {
  const exerciseTemplates: Record<string, any[]> = {
    '膝关节损伤': [
      { name: '直腿抬高', sets: 3, reps: 15, duration: '10分钟', description: '仰卧位，伸直膝关节缓慢抬高下肢至30度' },
      { name: '靠墙静蹲', sets: 3, reps: 1, duration: '30秒/组', description: '背部靠墙，屈膝约45度保持静止' },
      { name: '踝泵运动', sets: 4, reps: 20, duration: '5分钟', description: '踝关节做屈伸环绕运动，促进血液循环' },
    ],
    '肩关节损伤': [
      { name: '钟摆运动', sets: 3, reps: 15, duration: '8分钟', description: '上身前倾，患侧手臂自然下垂做钟摆摆动' },
      { name: '爬墙运动', sets: 3, reps: 10, duration: '10分钟', description: '面对墙壁，手指逐步向上爬行' },
      { name: '毛巾操', sets: 3, reps: 12, duration: '8分钟', description: '双手背后握毛巾，做上下拉动练习' },
    ],
    '腰部损伤': [
      { name: '五点支撑', sets: 3, reps: 10, duration: '10分钟', description: '仰卧，以头、双肘、双脚为支点抬起躯干' },
      { name: '小燕飞', sets: 3, reps: 12, duration: '8分钟', description: '俯卧，双臂双腿同时向上抬起' },
      { name: '猫牛式', sets: 3, reps: 15, duration: '6分钟', description: '四点跪位，交替做弓背和塌腰动作' },
    ],
    '踝关节损伤': [
      { name: '踝泵运动', sets: 4, reps: 25, duration: '8分钟', description: '踝关节用力做背伸和跖屈动作' },
      { name: '提踵训练', sets: 3, reps: 15, duration: '8分钟', description: '站立位缓慢踮起脚尖再放下' },
      { name: '平衡训练', sets: 3, reps: 1, duration: '30秒/组', description: '单脚站立保持平衡，患侧负重' },
    ],
    '肘关节损伤': [
      { name: '肘部屈伸', sets: 3, reps: 15, duration: '8分钟', description: '肘关节做缓慢的屈伸运动' },
      { name: '前臂旋转', sets: 3, reps: 20, duration: '6分钟', description: '肘关节屈曲90度，做前臂内外旋转' },
      { name: '握力训练', sets: 3, reps: 15, duration: '5分钟', description: '使用握力球或毛巾做抓握练习' },
    ],
  };

  const exercises = exerciseTemplates[injuryType] || [
    { name: '关节活动度训练', sets: 3, reps: 15, duration: '10分钟', description: '在无痛范围内进行关节各方向活动' },
    { name: '等长收缩训练', sets: 3, reps: 10, duration: '8分钟', description: '肌肉发力但不产生关节运动' },
    { name: '渐进性抗阻训练', sets: 3, reps: 12, duration: '10分钟', description: '使用弹力带增加阻力进行训练' },
  ];

  const duration = severity === '轻度' ? 4 : severity === '中度' ? 8 : 12;
  const dailyTasks: any[] = [];
  for (let i = 1; i <= duration * 7; i++) {
    dailyTasks.push({
      dayNumber: i,
      exercises: exercises.map(ex => ({ ...ex, completed: false })),
      reminderTime: '09:00',
      isCompleted: false,
    });
  }

  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + duration * 7);

  return {
    startDate,
    endDate,
    durationWeeks: duration,
    goals: `${duration}周内恢复${injuryType}部位的正常功能，减轻疼痛，增强肌肉力量`,
    notes: `损伤类型: ${injuryType}，严重程度: ${severity}。建议每周进行5-6天训练，配合热敷和适当休息。`,
    dailyTasks,
  };
};

export const calculateMemberProgress = (continuousDays: number, paidLevel: string): { level: string; nextLevel: string; progress: number } => {
  let level = '普通会员';
  let nextLevel = '银卡会员';
  let threshold = 30;

  if (paidLevel === 'GOLD') {
    level = '金卡会员';
    nextLevel = '—';
    threshold = 0;
    return { level, nextLevel, progress: 100 };
  }

  if (paidLevel === 'SILVER' || (continuousDays >= 30 && continuousDays < 90)) {
    level = '银卡会员';
    nextLevel = '金卡会员';
    threshold = 90;
    const progress = Math.min(100, (continuousDays / threshold) * 100);
    return { level, nextLevel, progress: Math.round(progress) };
  }

  if (continuousDays >= 90) {
    level = '金卡会员';
    nextLevel = '—';
    return { level, nextLevel, progress: 100 };
  }

  const progress = Math.min(100, (continuousDays / threshold) * 100);
  return { level, nextLevel, progress: Math.round(progress) };
};
