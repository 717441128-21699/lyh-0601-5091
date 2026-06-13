import React, { useState, useEffect } from 'react';
import { Card, List, Button, Modal, Form, DatePicker, Select, Input, Avatar, Rate, Tag, Row, Col, Empty, Tabs, message, Timeline, Statistic, Divider } from 'antd';
import {
  VideoCameraOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CrownOutlined,
  StarOutlined,
  UserOutlined,
  PlayCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { appointmentApi, therapistApi } from '../../services';
import { useAuthStore } from '../../store/auth';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;
const { TabPane } = Tabs;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待确认', color: 'orange', icon: <ClockCircleOutlined /> },
  CONFIRMED: { text: '已确认', color: 'blue', icon: <CalendarOutlined /> },
  COMPLETED: { text: '已完成', color: 'green', icon: <CheckCircleOutlined /> },
  CANCELLED: { text: '已取消', color: 'default', icon: <CloseCircleOutlined /> },
};

const Appointment: React.FC = () => {
  const { user } = useAuthStore();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [therapists, setTherapists] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [bookModal, setBookModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form] = Form.useForm();
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [a, t]: any = await Promise.all([
        appointmentApi.getList(),
        therapistApi.getList(),
      ]);
      setAppointments(a || []);
      setTherapists(t || []);
    } catch (e) {}
  };

  const loadSlots = async (date: any, therapistId?: string) => {
    try {
      const params: any = { date: date?.toISOString() };
      if (therapistId) params.therapistId = therapistId;
      const res: any = await appointmentApi.getAvailableSlots(params);
      setSlots(res || []);
    } catch (e) {}
  };

  const handleBook = () => {
    form.resetFields();
    setSelectedDate(null);
    setSlots([]);
    setBookModal(true);
  };

  const handleDateChange = (date: any) => {
    setSelectedDate(date);
    if (date) {
      const therapistId = form.getFieldValue('therapistId');
      loadSlots(date, therapistId);
    }
  };

  const handleSubmit = async (values: any) => {
    if (!values.slotId && !values.preferredTime) {
      message.warning('请选择预约时间段');
      return;
    }
    setSubmitting(true);
    try {
      const slot = slots.find((s: any) => s.id === values.slotId);
      await appointmentApi.book({
        therapistId: slot?.therapistId || values.therapistId,
        preferredDate: selectedDate?.toISOString(),
        preferredTime: slot ? `${slot.startTime}-${slot.endTime}` : values.preferredTime,
        notes: values.notes,
      });
      message.success('预约成功！康复师已收到通知');
      setBookModal(false);
      loadData();
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const handleView = async (id: string) => {
    try {
      const res: any = await appointmentApi.getDetail(id);
      setSelected(res);
      setDetailModal(true);
    } catch (e) {}
  };

  const handleCancel = async (id: string) => {
    Modal.confirm({
      title: '确认取消预约',
      content: '取消后该时间段将释放给其他用户，确定取消吗？',
      onOk: async () => {
        try {
          await appointmentApi.cancel(id);
          message.success('已取消预约');
          loadData();
        } catch (e) {}
      },
    });
  };

  const getLevelInfo = (level: string) => {
    const map: Record<string, { text: string; color: string }> = {
      JUNIOR: { text: '初级', color: 'blue' },
      SENIOR: { text: '资深', color: 'purple' },
      EXPERT: { text: '专家', color: 'gold' },
    };
    return map[level] || map.JUNIOR;
  };

  const isGoldOrSilver = user?.memberLevel === 'GOLD' || user?.memberLevel === 'SILVER';

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="总预约次数" value={appointments.length} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic
              title="待进行"
              value={appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING').length}
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="已完成" value={appointments.filter(a => a.status === 'COMPLETED').length} valueStyle={{ color: '#52c41a' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic
              title="本月可用次数"
              value={user?.memberLevel === 'NORMAL' ? '1次/周' : '无限次'}
              valueStyle={{ color: isGoldOrSilver ? '#52c41a' : '#1677ff' }}
            />
          </Card>
        </Col>
      </Row>

      {isGoldOrSilver && (
        <Card
          style={{ marginBottom: 24, border: '1px solid #ffe58f', background: 'linear-gradient(135deg, #fffbe6 0%, #fff 100%)' }}
          bodyStyle={{ padding: '16px 24px' }}
        >
          <Row align="middle" justify="space-between">
            <div>
              <Tag color="gold" icon={<CrownOutlined />} style={{ fontSize: 14, padding: '2px 12px' }}>
                会员特权
              </Tag>
              <span style={{ marginLeft: 12 }}>
                您是{user?.memberLevel === 'GOLD' ? '金卡' : '银卡'}会员，享受
                <strong style={{ margin: '0 4px' }}>无限次视频指导</strong>
                和<strong style={{ margin: '0 4px' }}>优先匹配资深康复师</strong>权益
              </span>
            </div>
          </Row>
        </Card>
      )}

      <Card
        title={<span className="section-title">📹 我的视频预约</span>}
        extra={
          <Button type="primary" icon={<VideoCameraOutlined />} size="large" onClick={handleBook}>
            预约视频指导
          </Button>
        }
      >
        <Tabs defaultActiveKey="all">
          <TabPane tab="全部" key="all">
            <AppointmentList
              list={appointments}
              onView={handleView}
              onCancel={handleCancel}
              statusMap={statusMap}
            />
          </TabPane>
          <TabPane tab="待进行" key="upcoming">
            <AppointmentList
              list={appointments.filter(a => a.status === 'CONFIRMED' || a.status === 'PENDING')}
              onView={handleView}
              onCancel={handleCancel}
              statusMap={statusMap}
            />
          </TabPane>
          <TabPane tab="已完成" key="completed">
            <AppointmentList
              list={appointments.filter(a => a.status === 'COMPLETED')}
              onView={handleView}
              onCancel={handleCancel}
              statusMap={statusMap}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="📹 预约一对一视频指导"
        open={bookModal}
        onCancel={() => setBookModal(false)}
        width={720}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{ marginBottom: 16, padding: 12, background: '#f0f5ff', borderRadius: 8 }}>
            <strong>💡 预约说明：</strong>系统将根据您的会员等级自动匹配最优康复师。
            {isGoldOrSilver && (
              <span style={{ color: '#52c41a', marginLeft: 8 }}>
                <CrownOutlined /> 您是尊贵的会员，将优先匹配资深/专家级康复师！
              </span>
            )}
          </div>

          <Form.Item name="therapistId" label="选择康复师（可选，不选则系统自动匹配）">
            <Select
              placeholder="系统智能匹配"
              allowClear
              onChange={(val) => selectedDate && loadSlots(selectedDate, val)}
            >
              {therapists.map((t) => {
                const level = getLevelInfo(t.level);
                return (
                  <Option key={t.id} value={t.id}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span>
                        {t.name} - {t.title}
                      </span>
                      <div>
                        <Tag color={level.color}>{level.text}</Tag>
                        <Rate disabled allowHalf defaultValue={t.rating} style={{ fontSize: 12, marginLeft: 8 }} />
                      </div>
                    </div>
                  </Option>
                );
              })}
            </Select>
          </Form.Item>

          <Form.Item name="preferredDate" label="选择日期" rules={[{ required: true, message: '请选择预约日期' }]}>
            <DatePicker
              style={{ width: '100%' }}
              disabledDate={(current) => current && current < dayjs().startOf('day')}
              onChange={handleDateChange}
            />
          </Form.Item>

          {selectedDate && (
            <Form.Item name="slotId" label="选择时间段" rules={[{ required: true, message: '请选择时间段' }]}>
              {slots.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: '#8c8c8c', background: '#fafafa', borderRadius: 8 }}>
                  <ClockCircleOutlined style={{ fontSize: 32, marginBottom: 8 }} />
                  <div>暂无可用时段，请选择其他日期或康复师</div>
                </div>
              ) : (
                <Row gutter={[12, 12]}>
                  {slots.map((slot) => {
                    const level = getLevelInfo(slot.therapist.level);
                    const isPreferred = isGoldOrSilver && (slot.therapist.level === 'EXPERT' || slot.therapist.level === 'SENIOR');
                    return (
                      <Col span={12} key={slot.id}>
                        <div
                          style={{
                            padding: 14,
                            border: '2px solid transparent',
                            borderRadius: 10,
                            cursor: 'pointer',
                            background: isPreferred ? '#fffbe6' : '#fafafa',
                          }}
                          onClick={() => form.setFieldsValue({ slotId: slot.id })}
                          className={form.getFieldValue('slotId') === slot.id ? 'selected' : ''}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <strong style={{ fontSize: 16 }}>
                                <ClockCircleOutlined /> {slot.startTime} - {slot.endTime}
                              </strong>
                            </div>
                            {isPreferred && <Tag color="gold">会员优先</Tag>}
                          </div>
                          <div style={{ marginTop: 8, fontSize: 13, color: '#595959' }}>
                            <Avatar size={20} icon={<UserOutlined />} style={{ marginRight: 6 }} />
                            {slot.therapist.name}
                            <Tag color={level.color} style={{ marginLeft: 6 }}>{level.text}</Tag>
                            <Rate disabled allowHalf defaultValue={slot.therapist.rating} style={{ fontSize: 12, marginLeft: 6 }} />
                          </div>
                          {form.getFieldValue('slotId') === slot.id && (
                            <Tag color="green" style={{ marginTop: 8 }}>
                              <CheckCircleOutlined /> 已选择
                            </Tag>
                          )}
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              )}
            </Form.Item>
          )}

          <Form.Item name="notes" label="备注说明（选填）">
            <TextArea rows={3} placeholder="请描述您想咨询的问题或需要重点指导的内容..." />
          </Form.Item>

          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setBookModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" icon={<VideoCameraOutlined />} loading={submitting}>
              确认预约
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="视频预约详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={640}
        footer={[
          selected?.status === 'CONFIRMED' && (
            <Button key="join" type="primary" icon={<PlayCircleOutlined />} href={selected.meetingUrl} target="_blank">
              进入视频会议室
            </Button>
          ),
          selected?.status === 'CONFIRMED' && (
            <Button key="cancel" danger onClick={() => { handleCancel(selected.id); setDetailModal(false); }}>
              取消预约
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
      >
        {selected && (
          <div>
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <Card size="small">
                  <div style={{ color: '#8c8c8c' }}>预约状态</div>
                  <Tag color={statusMap[selected.status].color} style={{ fontSize: 14, marginTop: 4 }}>
                    {statusMap[selected.status].icon} {statusMap[selected.status].text}
                  </Tag>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <div style={{ color: '#8c8c8c' }}>预约时间</div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>
                    {dayjs(selected.date).format('YYYY-MM-DD')}
                  </div>
                  <div style={{ color: '#1677ff' }}>
                    {selected.startTime} - {selected.endTime}
                  </div>
                </Card>
              </Col>
            </Row>

            <Divider orientation="left">👨‍⚕️ 康复师信息</Divider>
            <Card size="small" style={{ marginBottom: 16 }}>
              <Row align="middle" gutter={16}>
                <Col>
                  <Avatar size={56} icon={<UserOutlined />} style={{ backgroundColor: '#1677ff' }} />
                </Col>
                <Col flex="1">
                  <div style={{ fontSize: 16, fontWeight: 600 }}>
                    {selected.therapist.name}
                    <Tag color={getLevelInfo(selected.therapist.level).color} style={{ marginLeft: 8 }}>
                      {getLevelInfo(selected.therapist.level).text}
                    </Tag>
                  </div>
                  <div style={{ color: '#595959' }}>{selected.therapist.title}</div>
                  <div style={{ color: '#8c8c8c', fontSize: 13 }}>专长：{selected.therapist.specialty}</div>
                </Col>
              </Row>
            </Card>

            {selected.meetingUrl && selected.status === 'CONFIRMED' && (
              <Alert
                message="视频会议链接"
                description={
                  <div>
                    <a href={selected.meetingUrl} target="_blank" rel="noreferrer">
                      {selected.meetingUrl}
                    </a>
                    <div style={{ marginTop: 8, fontSize: 12, color: '#8c8c8c' }}>
                      请在预约时间前5分钟点击链接进入会议室
                    </div>
                  </div>
                }
                type="success"
                showIcon
                style={{ marginBottom: 16 }}
              />
            )}

            {selected.notes && (
              <>
                <Divider orientation="left">📝 预约备注</Divider>
                <div style={{ padding: 14, background: '#fafafa', borderRadius: 8 }}>{selected.notes}</div>
              </>
            )}

            {selected.summary && (
              <>
                <Divider orientation="left">✅ 指导总结</Divider>
                <div style={{ padding: 14, background: '#f6ffed', borderRadius: 8 }}>{selected.summary}</div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

const AppointmentList: React.FC<{
  list: any[];
  onView: (id: string) => void;
  onCancel: (id: string) => void;
  statusMap: Record<string, any>;
}> = ({ list, onView, onCancel, statusMap }) => {
  if (list.length === 0) {
    return <Empty description="暂无预约记录" />;
  }
  return (
    <Timeline
      mode="left"
      items={list.map((item) => {
        const st = statusMap[item.status];
        return {
          color: item.status === 'COMPLETED' ? 'green' : item.status === 'CANCELLED' ? 'gray' : 'blue',
          children: (
            <div style={{ padding: 16, background: '#fafafa', borderRadius: 12 }}>
              <Row align="middle" justify="space-between">
                <div>
                  <Tag color={st.color} icon={st.icon} style={{ fontSize: 14, marginBottom: 8 }}>
                    {st.text}
                  </Tag>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>
                    {dayjs(item.date).format('YYYY-MM-DD')} {item.startTime} - {item.endTime}
                  </div>
                  <div style={{ marginTop: 8, color: '#595959' }}>
                    <Avatar size={20} style={{ marginRight: 6, backgroundColor: '#1677ff' }} icon={<UserOutlined />} />
                    康复师：{item.therapist?.name}（{item.therapist?.title}）
                  </div>
                  {item.notes && (
                    <div style={{ marginTop: 8, fontSize: 13, color: '#8c8c8c' }}>备注：{item.notes}</div>
                  )}
                </div>
                <div>
                  <Button type="primary" size="small" onClick={() => onView(item.id)} style={{ marginRight: 8 }}>
                    详情
                  </Button>
                  {item.status === 'CONFIRMED' && (
                    <Button size="small" danger onClick={() => onCancel(item.id)}>
                      取消
                    </Button>
                  )}
                </div>
              </Row>
            </div>
          ),
          label: <div style={{ paddingTop: 4, width: 120 }}>
            <div style={{ color: '#8c8c8c' }}>预约创建</div>
            <div style={{ fontSize: 12 }}>{dayjs(item.createdAt).format('MM-DD HH:mm')}</div>
          </div>,
        };
      })}
    />
  );
};

export default Appointment;
