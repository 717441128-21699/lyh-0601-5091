import React, { useState, useEffect } from 'react';
import { Card, DatePicker, Table, Tag, Button, Modal, Empty, Avatar, Row, Col, Timeline, Divider, Statistic, Tooltip } from 'antd';
import {
  CalendarOutlined,
  VideoCameraOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { dashboardApi, therapistApi } from '../../services';
import dayjs, { Dayjs } from 'dayjs';

const TherapistSchedule: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [scheduleData, setScheduleData] = useState<any>({ schedules: {}, appointments: [] });
  const [therapists, setTherapists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTherapists();
    loadSchedule();
  }, [selectedDate]);

  const loadTherapists = async () => {
    try {
      const res: any = await therapistApi.getList();
      setTherapists(res || []);
    } catch (e) {}
  };

  const loadSchedule = async () => {
    setLoading(true);
    try {
      const res: any = await dashboardApi.getTherapistSchedules({ date: selectedDate.toISOString() });
      setScheduleData(res || { schedules: {}, appointments: [] });
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const getLevelInfo = (level: string) => {
    const map: Record<string, { text: string; color: string }> = {
      JUNIOR: { text: '初级', color: 'blue' },
      SENIOR: { text: '资深', color: 'purple' },
      EXPERT: { text: '专家', color: 'gold' },
    };
    return map[level] || map.JUNIOR;
  };

  const columns = [
    {
      title: '康复师',
      key: 'therapist',
      width: 200,
      fixed: 'left' as const,
      render: (_: any, r: any) => {
        const level = getLevelInfo(r.level);
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Avatar size={36} style={{ marginRight: 10, backgroundColor: '#52c41a' }} icon={<UserOutlined />} src={r.avatar} />
            <div>
              <div style={{ fontWeight: 600 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                {r.title} <Tag color={level.color} style={{ fontSize: 11 }}>{level.text}</Tag>
              </div>
            </div>
          </div>
        );
      },
    },
    {
      title: '排班时段',
      key: 'schedule',
      render: (_: any, r: any) => {
        const therapistSchedules = scheduleData.schedules[r.id] || [];
        if (therapistSchedules.length === 0) {
          return <Tag color="default" style={{ borderStyle: 'dashed' }}>今日无排班</Tag>;
        }
        return (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {therapistSchedules.map((s: any) => {
              const matchedApt = scheduleData.appointments?.find((a: any) => a.scheduleId === s.id);
              return (
                <Tooltip key={s.id} title={s.isAvailable ? '空闲可预约' : `已被 ${matchedApt?.user?.name || '用户'} 预约`}>
                  <Tag
                    color={s.isAvailable ? 'green' : 'blue'}
                    style={{ fontSize: 13, padding: '2px 8px', cursor: 'pointer' }}
                  >
                    {s.isAvailable ? <CheckCircleOutlined /> : <VideoCameraOutlined />}
                    &nbsp;{s.startTime}-{s.endTime}
                  </Tag>
                </Tooltip>
              );
            })}
          </div>
        );
      },
    },
    {
      title: '排班数',
      key: 'count',
      width: 100,
      align: 'center' as const,
      render: (_: any, r: any) => (scheduleData.schedules[r.id] || []).length,
    },
    {
      title: '空闲数',
      key: 'available',
      width: 100,
      align: 'center' as const,
      render: (_: any, r: any) => {
        const list = scheduleData.schedules[r.id] || [];
        const count = list.filter((s: any) => s.isAvailable).length;
        return <span style={{ color: '#52c41a', fontWeight: 600 }}>{count}</span>;
      },
    },
    {
      title: '被预约数',
      key: 'booked',
      width: 100,
      align: 'center' as const,
      render: (_: any, r: any) => {
        const list = scheduleData.schedules[r.id] || [];
        const count = list.filter((s: any) => !s.isAvailable).length;
        return <span style={{ color: '#1677ff', fontWeight: 600 }}>{count}</span>;
      },
    },
  ];

  const totalSchedules = Object.values(scheduleData.schedules || {}).reduce((sum: number, arr: any) => sum + arr.length, 0);
  const totalAvailable = Object.values(scheduleData.schedules || {}).reduce(
    (sum: number, arr: any) => sum + (arr as any[]).filter((s: any) => s.isAvailable).length, 0
  );

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="排班康复师" value={therapists.length} suffix="人" valueStyle={{ color: '#1677ff' }} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="总排班次" value={totalSchedules} suffix="个" valueStyle={{ color: '#722ed1' }} prefix={<CalendarOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="空闲时段" value={totalAvailable} suffix="个" valueStyle={{ color: '#52c41a' }} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="已预约" value={scheduleData.appointments?.length || 0} suffix="场" valueStyle={{ color: '#1677ff' }} prefix={<VideoCameraOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card
        title={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="section-title">📅 康复师排班视图 - {selectedDate.format('YYYY年MM月DD日')}</span>
            <div>
              <DatePicker value={selectedDate} onChange={(d) => d && setSelectedDate(d)} allowClear={false} />
            </div>
          </div>
        }
      >
        <Table
          columns={columns}
          dataSource={therapists}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1000 }}
          locale={{ emptyText: <Empty description="暂无康复师数据" /> }}
          pagination={false}
        />
      </Card>

      {scheduleData.appointments?.length > 0 && (
        <Card title={<span className="section-title">📹 今日已确认的视频预约</span>} style={{ marginTop: 24 }}>
          <Timeline
            mode="left"
            items={scheduleData.appointments.map((apt: any) => ({
              color: 'blue',
              children: (
                <div style={{ padding: 16, background: '#e6f7ff', borderRadius: 10, border: '1px solid #91d5ff' }}>
                  <Row justify="space-between" align="middle">
                    <Col flex="1">
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                        <VideoCameraOutlined style={{ color: '#1677ff', fontSize: 18, marginRight: 8 }} />
                        <strong style={{ fontSize: 16 }}>{apt.startTime} - {apt.endTime}</strong>
                        <Tag color="blue" style={{ marginLeft: 10 }}>
                          {apt.therapist?.name} ↔ {apt.user?.name}
                        </Tag>
                      </div>
                      <div style={{ display: 'flex', gap: 24, color: '#595959' }}>
                        <span>
                          <Avatar size={18} style={{ marginRight: 4 }} icon={<UserOutlined />} />
                          康复师：{apt.therapist?.name}（{apt.therapist?.title}）
                        </span>
                        <span>
                          <Avatar size={18} style={{ backgroundColor: '#52c41a', marginRight: 4 }} icon={<UserOutlined />} />
                          用户：{apt.user?.name}（{apt.user?.phone}）
                        </span>
                      </div>
                      {apt.notes && (
                        <div style={{ marginTop: 8, fontSize: 13, color: '#8c8c8c' }}>
                          📝 备注：{apt.notes.substring(0, 80)}
                        </div>
                      )}
                    </Col>
                    <Col>
                      <Button type="primary" size="small" icon={<VideoCameraOutlined />} href={apt.meetingUrl} target="_blank">
                        入会链接
                      </Button>
                    </Col>
                  </Row>
                </div>
              ),
              label: <div style={{ paddingTop: 4 }}>
                <div style={{ color: '#8c8c8c' }}>{apt.startTime}</div>
              </div>,
            }))}
          />
        </Card>
      )}
    </div>
  );
};

export default TherapistSchedule;
