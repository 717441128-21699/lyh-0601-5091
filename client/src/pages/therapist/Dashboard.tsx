import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Tag, Button, Empty, Avatar, Divider, Badge } from 'antd';
import {
  FileTextOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  VideoCameraOutlined,
  TeamOutlined,
  QuestionCircleOutlined,
  ArrowRightOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { planApi, checkinApi, appointmentApi, questionApi, therapistApi } from '../../services';
import dayjs from 'dayjs';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({
    pendingPlans: 0, pendingCheckIns: 0, todayAppointments: 0, pendingQuestions: 0,
    totalPatients: 0,
  });
  const [pendingPlans, setPendingPlans] = useState<any[]>([]);
  const [pendingCheckIns, setPendingCheckIns] = useState<any[]>([]);
  const [todayAppointments, setTodayAppointments] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [plans, checkins, appointments, questions, patients]: any = await Promise.all([
        planApi.getList(),
        checkinApi.getHistory(),
        appointmentApi.getList(),
        questionApi.getList(),
        therapistApi.getPatients(),
      ]);

      const pendingPlansList = (plans || []).filter((p: any) => p.status === 'PENDING');
      const pendingCheckInsList = (checkins?.items || []).filter((c: any) => c.status === 'PENDING');
      const todayApts = (appointments || []).filter((a: any) =>
        dayjs(a.date).isSame(dayjs(), 'day') && (a.status === 'CONFIRMED' || a.status === 'PENDING')
      );
      const pendingQ = (questions || []).filter((q: any) => q.status === 'OPEN');

      setPendingPlans(pendingPlansList);
      setPendingCheckIns(pendingCheckInsList);
      setTodayAppointments(todayApts);

      setStats({
        pendingPlans: pendingPlansList.length,
        pendingCheckIns: pendingCheckInsList.length,
        todayAppointments: todayApts.length,
        pendingQuestions: pendingQ.length,
        totalPatients: patients?.length || 0,
      });
    } catch (e) {}
  };

  const statCards = [
    { title: '待审核计划', value: stats.pendingPlans, icon: <FileTextOutlined />, color: '#faad14', action: () => navigate('/therapist/plans') },
    { title: '待审核打卡', value: stats.pendingCheckIns, icon: <CheckCircleOutlined />, color: '#1677ff', action: () => navigate('/therapist/checkins') },
    { title: '今日视频', value: stats.todayAppointments, icon: <VideoCameraOutlined />, color: '#722ed1', action: () => navigate('/therapist/video') },
    { title: '待回复问题', value: stats.pendingQuestions, icon: <QuestionCircleOutlined />, color: '#eb2f96', action: () => navigate('/therapist/qa') },
    { title: '管理患者', value: stats.totalPatients, icon: <TeamOutlined />, color: '#52c41a', action: () => navigate('/therapist/patients') },
  ];

  return (
    <div>
      <Row gutter={[24, 24]}>
        {statCards.map((card, i) => (
          <Col span={4} key={i}>
            <Card className="stat-card" onClick={card.action} hoverable>
              <Row align="middle" justify="space-between">
                <Col>
                  <div className="card-title">{card.title}</div>
                  <div className="card-value" style={{ color: card.color }}>{card.value}</div>
                </Col>
                <div style={{
                  width: 48, height: 48, borderRadius: 12,
                  background: card.color + '22', color: card.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24,
                }}>
                  {card.icon}
                </div>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 0 }}>
        <Col span={12}>
          <Card
            title={<span className="section-title">📋 待审核康复计划 ({pendingPlans.length})</span>}
            extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/therapist/plans')}>全部审核</Button>}
            style={{ marginTop: 24 }}
          >
            {pendingPlans.length === 0 ? (
              <Empty description="暂无待审核计划" />
            ) : (
              <List
                dataSource={pendingPlans.slice(0, 5)}
                renderItem={(plan) => (
                  <List.Item key={plan.id} style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <List.Item.Meta
                      avatar={<Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={plan.user?.avatar} />}
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>{plan.user?.name}</strong>的康复计划</span>
                          <Tag color="orange" icon={<ClockCircleOutlined />}>待审核</Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ color: '#595959' }}>{plan.goals?.substring(0, 50)}...</div>
                          <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                            提交于 {dayjs(plan.createdAt).format('MM-DD HH:mm')} · 共 {plan.dailyTasks?.length || 0} 天训练
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col span={12}>
          <Card
            title={<span className="section-title">📸 待审核打卡 ({pendingCheckIns.length})</span>}
            extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/therapist/checkins')}>全部审核</Button>}
            style={{ marginTop: 24 }}
          >
            {pendingCheckIns.length === 0 ? (
              <Empty description="暂无待审核打卡" />
            ) : (
              <List
                dataSource={pendingCheckIns.slice(0, 5)}
                renderItem={(checkin) => (
                  <List.Item key={checkin.id} style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                    <List.Item.Meta
                      avatar={<Avatar style={{ backgroundColor: '#52c41a' }} icon={<UserOutlined />} src={checkin.user?.avatar} />}
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>{checkin.user?.name}</strong> 第 {checkin.task?.dayNumber} 天打卡</span>
                          <Tag color="blue">{checkin.photos?.length || 0}张照片</Tag>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ color: '#595959' }}>AI分析：{checkin.autoAnalysis?.substring(0, 40)}...</div>
                          <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                            {dayjs(checkin.checkInTime).format('MM-DD HH:mm')}
                          </div>
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      <Card
        title={<span className="section-title">📹 今日视频日程 ({todayAppointments.length})</span>}
        extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/therapist/video')}>查看全部</Button>}
        style={{ marginTop: 24 }}
      >
        {todayAppointments.length === 0 ? (
          <Empty description="今日暂无视频预约" />
        ) : (
          <Row gutter={[16, 16]}>
            {todayAppointments.map((apt) => (
              <Col span={8} key={apt.id}>
                <div style={{
                  padding: 16, background: 'linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)',
                  borderRadius: 12, border: '1px solid #91d5ff',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 16, fontWeight: 600, color: '#1677ff' }}>
                        <ClockCircleOutlined /> {apt.startTime} - {apt.endTime}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <Avatar size={20} style={{ marginRight: 6, backgroundColor: '#52c41a' }} icon={<UserOutlined />} />
                        {apt.user?.name}
                      </div>
                      {apt.notes && (
                        <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>
                          备注：{apt.notes.substring(0, 30)}...
                        </div>
                      )}
                    </div>
                    <Badge status="processing" text="待进行" />
                  </div>
                  <Divider style={{ margin: '12px 0' }} />
                  <Button type="primary" block size="small" icon={<VideoCameraOutlined />}
                    href={apt.meetingUrl} target="_blank">
                    进入会议室
                  </Button>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
