import React, { useState, useEffect } from 'react';
import { Card, List, Tag, Progress, Button, Empty, Descriptions, Modal, Steps, Timeline, message, Row, Col, Statistic, Tooltip } from 'antd';
import { CheckCircleOutlined, ClockCircleOutlined, PlayCircleOutlined, FileDoneOutlined, QuestionCircleOutlined, RocketOutlined } from '@ant-design/icons';
import { planApi } from '../../services';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { Step } = Steps;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待审核', color: 'orange', icon: <ClockCircleOutlined /> },
  APPROVED: { text: '已通过', color: 'blue', icon: <CheckCircleOutlined /> },
  REJECTED: { text: '已驳回', color: 'red', icon: <QuestionCircleOutlined /> },
  ACTIVE: { text: '进行中', color: 'green', icon: <PlayCircleOutlined /> },
  COMPLETED: { text: '已完成', color: 'purple', icon: <FileDoneOutlined /> },
};

const RehabPlan: React.FC = () => {
  const navigate = useNavigate();
  const [plans, setPlans] = useState<any[]>([]);
  const [detailModal, setDetailModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const res: any = await planApi.getList();
      setPlans(res || []);
    } catch (e) {}
  };

  const handleViewDetail = (plan: any) => {
    setSelectedPlan(plan);
    setDetailModal(true);
  };

  const handleActivate = async (id: string) => {
    Modal.confirm({
      title: '确认开始训练',
      content: '确认后将开始按计划执行康复训练，是否继续？',
      onOk: async () => {
        try {
          setLoading(true);
          await planApi.activate(id);
          message.success('计划已激活，开始训练吧！');
          loadPlans();
        } catch (e) {
        } finally {
          setLoading(false);
        }
      },
    });
  };

  const calculateProgress = (tasks: any[]) => {
    if (!tasks || tasks.length === 0) return 0;
    const completed = tasks.filter(t => t.isCompleted).length;
    return Math.round((completed / tasks.length) * 100);
  };

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="总计划数" value={plans.length} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="进行中" value={plans.filter(p => p.status === 'ACTIVE').length} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="待审核" value={plans.filter(p => p.status === 'PENDING').length} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="已完成" value={plans.filter(p => p.status === 'COMPLETED').length} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
      </Row>

      <Card 
        title={<span className="section-title">📝 我的康复计划</span>}
        extra={<Button type="primary" onClick={() => navigate('/user/medical')}>创建新计划</Button>}
        style={{ marginTop: 24 }}
      >
        {plans.length === 0 ? (
          <Empty description="暂无康复计划，请先录入伤病史以生成个性化康复方案" />
        ) : (
          <List
            itemLayout="vertical"
            dataSource={plans}
            renderItem={(plan) => {
              const progress = calculateProgress(plan.dailyTasks);
              const status = statusMap[plan.status];
              return (
                <List.Item key={plan.id} style={{ marginBottom: 16, background: '#fafafa', borderRadius: 12, padding: 20 }}>
                  <Row gutter={24}>
                    <Col flex="1">
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                        <Tag color={status.color} icon={status.icon} style={{ fontSize: 14, padding: '4px 12px' }}>
                          {status.text}
                        </Tag>
                        <span style={{ marginLeft: 12, fontSize: 16, fontWeight: 600 }}>
                          {plan.goals?.substring(0, 50)}{plan.goals?.length > 50 ? '...' : ''}
                        </span>
                      </div>
                      
                      <div style={{ marginBottom: 12 }}>
                        <Steps size="small" current={
                          plan.status === 'COMPLETED' ? 4 :
                          plan.status === 'ACTIVE' ? 3 :
                          plan.status === 'APPROVED' ? 2 :
                          plan.status === 'PENDING' ? 1 : 0
                        }>
                          <Step title="创建" status="finish" />
                          <Step title="审核" status={['PENDING'].includes(plan.status) ? 'process' : 'finish'} />
                          <Step title="训练" status={['ACTIVE', 'COMPLETED'].includes(plan.status) ? 'finish' : 'wait'} />
                          <Step title="完成" status={plan.status === 'COMPLETED' ? 'finish' : 'wait'} />
                        </Steps>
                      </div>

                      <Row gutter={[24, 12]}>
                        <Col span={8}>
                          <div style={{ color: '#8c8c8c', fontSize: 13 }}>📅 周期</div>
                          <div style={{ fontWeight: 500 }}>
                            {dayjs(plan.startDate).format('MM-DD')} ~ {dayjs(plan.endDate).format('MM-DD')}
                          </div>
                        </Col>
                        <Col span={8}>
                          <div style={{ color: '#8c8c8c', fontSize: 13 }}>🏃 总任务</div>
                          <div style={{ fontWeight: 500 }}>{plan.dailyTasks?.length || 0} 天训练任务</div>
                        </Col>
                        <Col span={8}>
                          <div style={{ color: '#8c8c8c', fontSize: 13 }}>👨‍⚕️ 康复师</div>
                          <div style={{ fontWeight: 500 }}>{plan.therapist?.name || '待分配'}</div>
                        </Col>
                      </Row>

                      {plan.feedback && (
                        <div style={{ marginTop: 12, padding: 12, background: plan.status === 'REJECTED' ? '#fff2f0' : '#f6ffed', borderRadius: 8 }}>
                          <strong style={{ color: plan.status === 'REJECTED' ? '#ff4d4f' : '#52c41a' }}>
                            {plan.status === 'REJECTED' ? '❌ 审核意见：' : '✅ 审核通过：'}
                          </strong>
                          {plan.feedback}
                        </div>
                      )}
                    </Col>
                    <Col flex="0 0 200px" style={{ borderLeft: '1px solid #f0f0f0', paddingLeft: 24 }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: 8, color: '#8c8c8c' }}>训练进度</div>
                        <Progress type="dashboard" percent={progress} size={120} />
                        <div style={{ marginTop: 12, color: '#8c8c8c', fontSize: 13 }}>
                          已完成 {plan.dailyTasks?.filter((t: any) => t.isCompleted).length || 0} / {plan.dailyTasks?.length || 0} 天
                        </div>
                      </div>
                      <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <Button block type="primary" onClick={() => handleViewDetail(plan)}>
                          查看详情
                        </Button>
                        {plan.status === 'APPROVED' && (
                          <Button block type="primary" icon={<RocketOutlined />} onClick={() => handleActivate(plan.id)} loading={loading}>
                            开始训练
                          </Button>
                        )}
                        {plan.status === 'ACTIVE' && (
                          <Button block onClick={() => navigate('/user/today')}>
                            今日打卡
                          </Button>
                        )}
                      </div>
                    </Col>
                  </Row>
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      <Modal
        title="康复计划详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={[
          selectedPlan?.status === 'ACTIVE' && (
            <Button type="primary" key="today" onClick={() => { setDetailModal(false); navigate('/user/today'); }}>
              前往今日打卡
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
        width={900}
      >
        {selectedPlan && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selectedPlan.status].color}>
                  {statusMap[selectedPlan.status].text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="康复师">
                {selectedPlan.therapist?.name || '待分配'}
                {selectedPlan.therapist?.title && `（${selectedPlan.therapist.title}）`}
              </Descriptions.Item>
              <Descriptions.Item label="开始日期" span={1}>
                {dayjs(selectedPlan.startDate).format('YYYY-MM-DD')}
              </Descriptions.Item>
              <Descriptions.Item label="结束日期" span={1}>
                {dayjs(selectedPlan.endDate).format('YYYY-MM-DD')}
              </Descriptions.Item>
              <Descriptions.Item label="康复目标" span={2}>
                {selectedPlan.goals}
              </Descriptions.Item>
              {selectedPlan.notes && (
                <Descriptions.Item label="备注说明" span={2}>
                  {selectedPlan.notes}
                </Descriptions.Item>
              )}
              {selectedPlan.feedback && (
                <Descriptions.Item label="康复师反馈" span={2}>
                  {selectedPlan.feedback}
                </Descriptions.Item>
              )}
            </Descriptions>

            <div className="section-title">📅 训练日程（前14天预览）</div>
            <Timeline
              mode="left"
              items={
                (selectedPlan.dailyTasks || []).slice(0, 14).map((task: any, idx: number) => ({
                  color: task.isCompleted ? 'green' : idx < 7 ? 'blue' : 'gray',
                  dot: task.isCompleted ? <CheckCircleOutlined style={{ fontSize: 16 }} /> : 
                       idx < 7 ? <PlayCircleOutlined style={{ fontSize: 16 }} /> : undefined,
                  children: (
                    <div style={{ padding: '8px 12px', background: task.isCompleted ? '#f6ffed' : '#fafafa', borderRadius: 8 }}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>
                        第 {task.dayNumber} 天 
                        {task.isCompleted && <Tag color="green" style={{ marginLeft: 8 }}>已完成</Tag>}
                      </div>
                      <div style={{ color: '#595959', fontSize: 13 }}>
                        {(task.exercises || []).map((ex: any, i: number) => (
                          <span key={i}>
                            {ex.name} ({ex.sets}×{ex.reps})
                            {i < (task.exercises || []).length - 1 ? '、' : ''}
                          </span>
                        ))}
                      </div>
                    </div>
                  ),
                  label: <div style={{ paddingTop: 4, color: '#8c8c8c' }}>
                    {dayjs(selectedPlan.startDate).add(task.dayNumber - 1, 'day').format('MM-DD')}
                  </div>,
                }))
              }
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default RehabPlan;
