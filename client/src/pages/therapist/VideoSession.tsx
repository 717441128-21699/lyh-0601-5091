import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, message, Empty, Avatar, Row, Col, Tabs, List, Timeline, Tooltip, Statistic } from 'antd';
import {
  VideoCameraOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  UserOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { appointmentApi } from '../../services';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { TabPane } = Tabs;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待确认', color: 'orange', icon: <ClockCircleOutlined /> },
  CONFIRMED: { text: '已确认', color: 'blue', icon: <CalendarOutlined /> },
  COMPLETED: { text: '已完成', color: 'green', icon: <CheckCircleOutlined /> },
  CANCELLED: { text: '已取消', color: 'default', icon: <CloseCircleOutlined /> },
};

const VideoSession: React.FC = () => {
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [summaryModal, setSummaryModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: any = await appointmentApi.getList();
      setAppointments(res || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (id: string) => {
    try {
      const res: any = await appointmentApi.getDetail(id);
      setSelected(res);
      setDetailModal(true);
    } catch (e) {}
  };

  const handleComplete = (apt: any) => {
    setSelected(apt);
    form.resetFields();
    setSummaryModal(true);
  };

  const handleSubmitSummary = async (values: any) => {
    setSubmitting(true);
    try {
      await appointmentApi.complete(selected.id, values);
      message.success('指导总结已提交');
      setSummaryModal(false);
      loadData();
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const stats = {
    today: appointments.filter(a => dayjs(a.date).isSame(dayjs(), 'day')).length,
    upcoming: appointments.filter(a => dayjs(a.date).isAfter(dayjs()) || (dayjs(a.date).isSame(dayjs(), 'day') && a.status === 'CONFIRMED')).length,
    completed: appointments.filter(a => a.status === 'COMPLETED').length,
    totalHours: Math.round(appointments.filter(a => a.status === 'COMPLETED').length * 1),
  };

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="今日视频" value={stats.today} prefix={<VideoCameraOutlined />} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="即将进行" value={stats.upcoming} prefix={<CalendarOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="已完成" value={stats.completed} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="累计指导" value={stats.totalHours} suffix="小时" prefix={<PlayCircleOutlined />} valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
      </Row>

      <Card title={<span className="section-title">📹 视频预约管理</span>}>
        <Tabs defaultActiveKey="all">
          <TabPane tab="全部预约" key="all">
            <AppointmentTable data={appointments} loading={loading} onView={handleView} onComplete={handleComplete} />
          </TabPane>
          <TabPane tab="待进行" key="upcoming">
            <AppointmentTable
              data={appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING')}
              loading={loading} onView={handleView} onComplete={handleComplete}
            />
          </TabPane>
          <TabPane tab="已完成" key="completed">
            <AppointmentTable data={appointments.filter(a => a.status === 'COMPLETED')} loading={loading} onView={handleView} onComplete={handleComplete} />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="视频预约详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={700}
        footer={[
          selected?.status === 'CONFIRMED' && (
            <Button key="join" type="primary" size="large" icon={<PlayCircleOutlined />}
              href={selected.meetingUrl} target="_blank">
              进入视频会议室
            </Button>
          ),
          selected?.status === 'CONFIRMED' && (
            <Button key="complete" icon={<CheckCircleOutlined />} onClick={() => { setDetailModal(false); handleComplete(selected); }}>
              完成指导
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
      >
        {selected && (
          <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              <Col span={12}>
                <Card size="small" style={{ background: '#e6f7ff' }}>
                  <div style={{ color: '#8c8c8c' }}>预约时间</div>
                  <div style={{ fontSize: 18, fontWeight: 600, color: '#1677ff', marginTop: 4 }}>
                    {dayjs(selected.date).format('YYYY-MM-DD')}
                  </div>
                  <div style={{ fontSize: 15, color: '#1677ff' }}>
                    {selected.startTime} - {selected.endTime}
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <div style={{ color: '#8c8c8c' }}>预约状态</div>
                  <Tag color={statusMap[selected.status].color} style={{ fontSize: 14, marginTop: 4 }}>
                    {statusMap[selected.status].icon} {statusMap[selected.status].text}
                  </Tag>
                </Card>
              </Col>
            </Row>

            <div style={{ padding: 20, background: '#fafafa', borderRadius: 12, marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                <Avatar size={48} style={{ backgroundColor: '#52c41a', marginRight: 12 }} icon={<UserOutlined />} src={selected.user?.avatar} />
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{selected.user?.name}</div>
                  <div style={{ fontSize: 13, color: '#8c8c8c' }}>{selected.user?.phone}</div>
                </div>
              </div>
              {selected.user?.memberLevel && (
                <Tag color={selected.user.memberLevel === 'GOLD' ? 'gold' : selected.user.memberLevel === 'SILVER' ? 'silver' : 'default'}>
                  {selected.user.memberLevel === 'GOLD' ? '🥇 金卡' : selected.user.memberLevel === 'SILVER' ? '🥈 银卡' : '👤 普通会员'}
                </Tag>
              )}
            </div>

            {selected.meetingUrl && (
              <div style={{ marginBottom: 16 }}>
                <Card type="inner" title="🔗 视频会议链接" style={{ borderColor: '#91d5ff', background: '#e6f7ff' }}>
                  <a href={selected.meetingUrl} target="_blank" rel="noreferrer" style={{ fontSize: 15 }}>
                    {selected.meetingUrl}
                  </a>
                  <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 6 }}>
                    💡 请在预约时间前5分钟进入会议室，准备好摄像头和麦克风
                  </div>
                </Card>
              </div>
            )}

            {selected.notes && (
              <div style={{ marginBottom: 16 }}>
                <Card type="inner" title="📝 用户备注">
                  <div style={{ lineHeight: 1.8 }}>{selected.notes}</div>
                </Card>
              </div>
            )}

            {selected.summary && (
              <Card type="inner" title={<span style={{ color: '#52c41a' }}>✅ 指导总结</span>} style={{ borderColor: '#b7eb8f', background: '#f6ffed' }}>
                <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{selected.summary}</div>
              </Card>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title="📝 提交本次指导总结"
        open={summaryModal}
        onCancel={() => setSummaryModal(false)}
        footer={null}
        width={600}
      >
        <div style={{ padding: 12, background: '#f6ffed', borderRadius: 8, marginBottom: 16 }}>
          <div style={{ fontSize: 13 }}>
            <strong>患者：</strong>{selected?.user?.name}
            <span style={{ margin: '0 12px' }}>·</span>
            <strong>时间：</strong>{selected && dayjs(selected.date).format('YYYY-MM-DD')} {selected?.startTime}-{selected?.endTime}
          </div>
        </div>
        <Form form={form} layout="vertical" onFinish={handleSubmitSummary}>
          <Form.Item name="summary" label="指导总结与建议" rules={[{ required: true, message: '请填写指导总结' }]}>
            <TextArea rows={8} placeholder="请详细填写本次指导的内容摘要、观察到的问题、给用户的后续训练建议等..." />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setSummaryModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" icon={<FileTextOutlined />} loading={submitting}>
              提交总结
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

const AppointmentTable: React.FC<{
  data: any[];
  loading: boolean;
  onView: (id: string) => void;
  onComplete: (apt: any) => void;
}> = ({ data, loading, onView, onComplete }) => {
  if (data.length === 0) return <Empty description="暂无预约记录" />;

  return (
    <Timeline
      mode="left"
      items={data.map((apt) => {
        const st = statusMap[apt.status];
        const isToday = dayjs(apt.date).isSame(dayjs(), 'day');
        return {
          color: apt.status === 'COMPLETED' ? 'green' : apt.status === 'CANCELLED' ? 'gray' : isToday ? 'blue' : 'blue',
          children: (
            <div style={{
              padding: 16, borderRadius: 12,
              background: isToday && apt.status === 'CONFIRMED' ? '#e6f7ff' : '#fafafa',
              border: isToday && apt.status === 'CONFIRMED' ? '1px solid #91d5ff' : '1px solid #f0f0f0'
            }}>
              <Row align="middle" justify="space-between">
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                    <Tag color={st.color} icon={st.icon} style={{ fontSize: 14 }}>{st.text}</Tag>
                    {isToday && apt.status === 'CONFIRMED' && (
                      <Tag color="blue" style={{ marginLeft: 8 }}>📌 今日</Tag>
                    )}
                    <strong style={{ fontSize: 15, marginLeft: 8 }}>
                      {dayjs(apt.date).format('YYYY-MM-DD')} {apt.startTime}-{apt.endTime}
                    </strong>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar size={22} style={{ marginRight: 6, backgroundColor: '#52c41a' }} icon={<UserOutlined />} />
                    <span>患者：{apt.user?.name}</span>
                    <span style={{ color: '#8c8c8c', margin: '0 12px' }}>|</span>
                    <span style={{ color: '#8c8c8c' }}>{apt.user?.phone}</span>
                    {apt.notes && <Tooltip title={apt.notes}><span style={{ marginLeft: 8 }}>📝 有备注</span></Tooltip>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button type="primary" size="small" onClick={() => onView(apt.id)}>
                    详情
                  </Button>
                  {apt.status === 'CONFIRMED' && (
                    <Button size="small" icon={<PlayCircleOutlined />} href={apt.meetingUrl} target="_blank">
                      入会
                    </Button>
                  )}
                  {apt.status === 'CONFIRMED' && (
                    <Button size="small" type="primary" ghost icon={<CheckCircleOutlined />} onClick={() => onComplete(apt)}>
                      完成
                    </Button>
                  )}
                </div>
              </Row>
            </div>
          ),
          label: <div style={{ width: 100, color: '#8c8c8c' }}>
            <div>预约创建</div>
            <div style={{ fontSize: 12 }}>{dayjs(apt.createdAt).format('MM-DD HH:mm')}</div>
          </div>,
        };
      })}
    />
  );
};

export default VideoSession;
