import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Progress, Button, Statistic, List, Tag, Empty, Avatar, Badge } from 'antd';
import {
  CalendarOutlined,
  TrophyOutlined,
  CrownOutlined,
  CheckCircleOutlined,
  PlayCircleOutlined,
  BellOutlined,
  ArrowRightOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { userApi, planApi, assessmentApi, medicalApi } from '../../services';
import dayjs from 'dayjs';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [todayTask, setTodayTask] = useState<any>(null);
  const [needAssessment, setNeedAssessment] = useState(false);
  const [histories, setHistories] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [s, t, a, h]: any = await Promise.all([
        userApi.getStats(),
        planApi.getTodayTask(),
        assessmentApi.checkPeriodic(),
        medicalApi.getHistories(),
      ]);
      setStats(s);
      setTodayTask(t);
      setNeedAssessment(a?.needAssessment || false);
      setHistories(h || []);
    } catch (e) {}
  };

  const getMemberLevelInfo = (level: string) => {
    const info: Record<string, { text: string; color: string; icon: string; className: string }> = {
      NORMAL: { text: '普通会员', color: '#8c8c8c', icon: '👤', className: '' },
      SILVER: { text: '银卡会员', color: '#95a5a6', icon: '🥈', className: 'silver' },
      GOLD: { text: '金卡会员', color: '#fda085', icon: '🥇', className: 'gold' },
    };
    return info[level] || info.NORMAL;
  };

  const memberInfo = getMemberLevelInfo(stats?.memberLevel || 'NORMAL');

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <div className={`member-card ${memberInfo.className}`}>
            <Row align="middle">
              <Col span={4}>
                <div style={{ fontSize: 64 }}>{memberInfo.icon}</div>
              </Col>
              <Col span={14}>
                <h2 style={{ color: 'white', margin: 0, fontSize: 24 }}>{memberInfo.text}</h2>
                <div style={{ opacity: 0.9, marginTop: 8 }}>
                  <TrophyOutlined /> 连续打卡 <strong>{stats?.continuousDays || 0}</strong> 天
                  <span style={{ margin: '0 12px' }}>|</span>
                  <CalendarOutlined /> 累计训练 <strong>{stats?.memberDays || 0}</strong> 天
                </div>
                <div style={{ marginTop: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, opacity: 0.85 }}>
                    <span>升级进度</span>
                    <span>{stats?.activePlan ? `${stats.activePlan.completedDays}/${stats.activePlan.totalDays}天` : '暂无康复计划'}</span>
                  </div>
                  <Progress 
                    percent={stats?.activePlan ? Math.round((stats.activePlan.completedDays / stats.activePlan.totalDays) * 100) : 0} 
                    showInfo={false} 
                    strokeColor={{ from: '#ffffff', to: '#ffffff' }} 
                    style={{ marginTop: 8 }}
                  />
                </div>
              </Col>
              <Col span={6} style={{ textAlign: 'right' }}>
                <Button 
                  type="primary" 
                  ghost 
                  size="large" 
                  icon={<CrownOutlined />} 
                  onClick={() => navigate('/user/member')}
                >
                  会员权益
                </Button>
              </Col>
            </Row>
          </div>
        </Col>

        <Col span={8}>
          <Row gutter={[16, 16]}>
            <Col span={12}>
              <Card className="stat-card" style={{ height: '100%' }}>
                <Statistic 
                  title={<span className="card-title">累计打卡</span>} 
                  value={stats?.totalCheckIns || 0} 
                  suffix="次"
                  valueStyle={{ color: '#52c41a' }}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>
            <Col span={12}>
              <Card className="stat-card" style={{ height: '100%' }}>
                <Statistic 
                  title={<span className="card-title">待办评估</span>} 
                  value={stats?.pendingAssessments || 0} 
                  suffix="项"
                  valueStyle={{ color: needAssessment ? '#ff4d4f' : '#faad14' }}
                  prefix={<BellOutlined />}
                />
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      {needAssessment && (
        <Card 
          style={{ marginTop: 24, border: '1px solid #ffccc7', background: '#fff2f0' }}
          bodyStyle={{ padding: '16px 24px' }}
        >
          <Row align="middle" justify="space-between">
            <div>
              <Tag color="red" style={{ fontSize: 14, padding: '2px 12px' }}>阶段评估提醒</Tag>
              <span style={{ marginLeft: 12, fontSize: 15 }}>
                您的两周评估周期已到，请及时完成阶段评估以调整康复方案
              </span>
            </div>
            <Button type="primary" danger icon={<ArrowRightOutlined />} onClick={() => navigate('/user/assessment')}>
              立即评估
            </Button>
          </Row>
        </Card>
      )}

      <Row gutter={[24, 24]} style={{ marginTop: 0 }}>
        <Col span={16}>
          <Card 
            title={<span className="section-title">🎯 今日训练任务</span>}
            extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/user/today')}>开始训练</Button>}
            style={{ marginTop: 24 }}
          >
            {todayTask?.task ? (
              <div>
                <div style={{ marginBottom: 16, padding: '12px 16px', background: '#e6f7ff', borderRadius: 8 }}>
                  <Row justify="space-between">
                    <div>
                      <strong>第 {todayTask.dayNumber} 天训练</strong>
                      <span style={{ marginLeft: 12, color: '#1677ff' }}>{todayTask.plan?.goals?.substring(0, 30)}...</span>
                    </div>
                    <Tag color="blue">共 {(todayTask.task.exercises || []).length} 个动作</Tag>
                  </Row>
                </div>
                {(todayTask.task.exercises || []).map((ex: any, idx: number) => (
                  <div key={idx} className={`exercise-card ${ex.completed ? 'done' : ''}`}>
                    <Row align="middle" justify="space-between">
                      <Col>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          {ex.completed ? (
                            <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 20, marginRight: 12 }} />
                          ) : (
                            <PlayCircleOutlined style={{ color: '#1677ff', fontSize: 20, marginRight: 12 }} />
                          )}
                          <div>
                            <div style={{ fontWeight: 600, color: ex.completed ? '#52c41a' : '#262626' }}>{ex.name}</div>
                            <div style={{ fontSize: 13, color: '#8c8c8c', marginTop: 4 }}>
                              {ex.sets}组 × {ex.reps}次 · 约{ex.duration}
                            </div>
                          </div>
                        </div>
                      </Col>
                      <div style={{ fontSize: 12, color: '#8c8c8c', maxWidth: 300 }}>
                        {ex.description}
                      </div>
                    </Row>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无训练任务，请先创建康复计划">
                <Button type="primary" onClick={() => navigate('/user/medical')}>录入伤病史</Button>
              </Empty>
            )}
          </Card>
        </Col>

        <Col span={8}>
          <Card title={<span className="section-title">📋 伤病史档案</span>} style={{ marginTop: 24 }}>
            {histories.length === 0 ? (
              <Empty description="暂无伤病史记录" />
            ) : (
              <List
                dataSource={histories.slice(0, 3)}
                renderItem={(item) => (
                  <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <List.Item.Meta
                      title={
                        <div>
                          <strong>{item.injuryType}</strong>
                          <Tag color={item.severity === '轻度' ? 'green' : item.severity === '中度' ? 'orange' : 'red'} style={{ marginLeft: 8 }}>
                            {item.severity}
                          </Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ color: '#595959' }}>{item.injuryPart}</div>
                          <div style={{ fontSize: 12, color: '#bfbfbf', marginTop: 4 }}>
                            {dayjs(item.injuryDate).format('YYYY-MM-DD')}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
            {histories.length > 3 && (
              <Button type="link" block onClick={() => navigate('/user/medical')}>
                查看全部 ({histories.length}) <ArrowRightOutlined />
              </Button>
            )}
          </Card>

          <Card title={<span className="section-title">💡 快速入口</span>} style={{ marginTop: 24 }}>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Button block size="large" style={{ height: 80 }} onClick={() => navigate('/user/today')}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: 24 }}>📸</span>
                    <span style={{ marginTop: 4 }}>打卡训练</span>
                  </div>
                </Button>
              </Col>
              <Col span={12}>
                <Button block size="large" style={{ height: 80 }} onClick={() => navigate('/user/appointment')}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: 24 }}>📹</span>
                    <span style={{ marginTop: 4 }}>视频指导</span>
                  </div>
                </Button>
              </Col>
              <Col span={12}>
                <Button block size="large" style={{ height: 80 }} onClick={() => navigate('/user/qa')}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: 24 }}>💬</span>
                    <span style={{ marginTop: 4 }}>在线答疑</span>
                  </div>
                </Button>
              </Col>
              <Col span={12}>
                <Button block size="large" style={{ height: 80 }} onClick={() => navigate('/user/plan')}>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <span style={{ fontSize: 24 }}>📝</span>
                    <span style={{ marginTop: 4 }}>康复方案</span>
                  </div>
                </Button>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
