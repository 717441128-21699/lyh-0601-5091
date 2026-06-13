import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, DatePicker, TimePicker, Row, Col, message, Empty, Popconfirm, Calendar, Badge, List, Avatar, Tooltip } from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  CalendarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  VideoCameraOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { therapistApi } from '../../services';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

const Schedule: React.FC = () => {
  const [schedules, setSchedules] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Dayjs>(dayjs());
  const [dateSchedules, setDateSchedules] = useState<any[]>([]);

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      const res: any = await therapistApi.getSchedules();
      setSchedules(res || []);
      filterByDate(selectedDate);
    } catch (e) {}
  };

  const filterByDate = (date: Dayjs) => {
    const filtered = schedules.filter((s) => dayjs(s.date).isSame(date, 'day'));
    setDateSchedules(filtered);
  };

  const handleSelectDate = (date: Dayjs) => {
    setSelectedDate(date);
    filterByDate(date);
  };

  const handleAdd = () => {
    form.resetFields();
    form.setFieldsValue({ date: selectedDate });
    setModalVisible(true);
  };

  const handleBatchAdd = async () => {
    const batchData = [];
    for (let i = 0; i < 7; i++) {
      const d = dayjs().add(i, 'day');
      batchData.push({ date: d.toISOString(), startTime: '09:00', endTime: '10:00' });
      batchData.push({ date: d.toISOString(), startTime: '14:00', endTime: '15:00' });
    }
    Modal.confirm({
      title: '批量创建排班',
      content: '将为未来7天（每天上午9-10点、下午2-3点）创建排班，确认吗？',
      onOk: async () => {
        try {
          await therapistApi.batchCreateSchedules({ schedules: batchData });
          message.success('批量创建成功，共创建14个时段');
          loadSchedules();
        } catch (e) {}
      },
    });
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      await therapistApi.createSchedule({
        date: values.date?.toISOString(),
        startTime: values.time?.[0]?.format('HH:mm'),
        endTime: values.time?.[1]?.format('HH:mm'),
      });
      message.success('排班创建成功');
      setModalVisible(false);
      loadSchedules();
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await therapistApi.deleteSchedule(id);
      message.success('删除成功');
      loadSchedules();
    } catch (e) {}
  };

  const getListData = (value: Dayjs) => {
    const daySchedules = schedules.filter((s) => dayjs(s.date).isSame(value, 'day'));
    return daySchedules.map((s) => ({
      type: s.isAvailable ? 'success' : 'error',
      content: `${s.startTime}-${s.endTime}`,
    }));
  };

  const dateCellRender = (value: Dayjs) => {
    const listData = getListData(value);
    return (
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {listData.slice(0, 2).map((item, i) => (
          <li key={i} style={{ fontSize: 11, lineHeight: 1.6 }}>
            <Badge status={item.type as any} text={item.content} />
          </li>
        ))}
        {listData.length > 2 && <li style={{ fontSize: 11, color: '#8c8c8c' }}>+{listData.length - 2} 更多</li>}
      </ul>
    );
  };

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <Card
            title={<span className="section-title">📅 排班日历</span>}
            extra={
              <div>
                <Button icon={<PlusOutlined />} onClick={handleAdd} style={{ marginRight: 8 }}>
                  添加排班
                </Button>
                <Button type="primary" icon={<CalendarOutlined />} onClick={handleBatchAdd}>
                  批量生成本周排班
                </Button>
              </div>
            }
          >
            <Calendar
              cellRender={dateCellRender}
              onSelect={handleSelectDate}
              value={selectedDate}
            />
          </Card>
        </Col>
        <Col span={8}>
          <Card title={<span className="section-title">
            {selectedDate.format('YYYY年MM月DD日')} 排班
          </span>}>
            {dateSchedules.length === 0 ? (
              <Empty description="当日暂无排班" />
            ) : (
              <List
                dataSource={dateSchedules.sort((a, b) => a.startTime.localeCompare(b.startTime))}
                renderItem={(item) => (
                  <List.Item
                    key={item.id}
                    style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}
                    actions={[
                      <Popconfirm title="确定删除该排班？" onConfirm={() => handleDelete(item.id)}>
                        <Button type="text" danger size="small" icon={<DeleteOutlined />} />
                      </Popconfirm>,
                    ]}
                  >
                    <List.Item.Meta
                      avatar={
                        <div style={{
                          width: 48, height: 48, borderRadius: 10,
                          background: item.isAvailable ? '#f6ffed' : '#fff2f0',
                          border: `1px solid ${item.isAvailable ? '#b7eb8f' : '#ffccc7'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 20,
                        }}>
                          <ClockCircleOutlined style={{ color: item.isAvailable ? '#52c41a' : '#ff4d4f' }} />
                        </div>
                      }
                      title={
                        <div>
                          <strong style={{ fontSize: 15 }}>
                            {item.startTime} - {item.endTime}
                          </strong>
                          <Tag color={item.isAvailable ? 'green' : 'red'} style={{ marginLeft: 8 }}>
                            {item.isAvailable ? <CheckCircleOutlined /> : <CloseCircleOutlined />}
                            {item.isAvailable ? '可预约' : '已预约'}
                          </Tag>
                        </div>
                      }
                      description={<span style={{ color: '#8c8c8c' }}>
                        时长: {parseInt(item.endTime.split(':')[0]) * 60 + parseInt(item.endTime.split(':')[1])
                          - parseInt(item.startTime.split(':')[0]) * 60 - parseInt(item.startTime.split(':')[1])}分钟
                      </span>}
                    />
                  </List.Item>
                )}
              />
            )}

            <div style={{ marginTop: 20, padding: 16, background: '#f5f7fa', borderRadius: 10 }}>
              <div style={{ fontSize: 13, color: '#595959' }}>
                <strong>📊 排班统计</strong>
              </div>
              <Row gutter={[12, 8]} style={{ marginTop: 12 }}>
                <Col span={12}>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>总排班数</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: '#1677ff' }}>{schedules.length}</div>
                </Col>
                <Col span={12}>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>可预约</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: '#52c41a' }}>
                    {schedules.filter(s => s.isAvailable).length}
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>本周排班</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: '#722ed1' }}>
                    {schedules.filter(s => dayjs(s.date).diff(dayjs(), 'day') <= 7 && dayjs(s.date).diff(dayjs(), 'day') >= 0).length}
                  </div>
                </Col>
                <Col span={12}>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>已被预约</div>
                  <div style={{ fontSize: 22, fontWeight: 600, color: '#faad14' }}>
                    {schedules.filter(s => !s.isAvailable).length}
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>

      <Modal title="添加排班" open={modalVisible} onCancel={() => setModalVisible(false)} footer={null} width={500}>
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="date" label="选择日期" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} disabledDate={(d) => d && d < dayjs().startOf('day')} />
          </Form.Item>
          <Form.Item name="time" label="选择时间段" rules={[{ required: true, message: '请选择时间段' }]}>
            <TimePicker.RangePicker format="HH:mm" style={{ width: '100%' }} minuteStep={30} />
          </Form.Item>
          <div style={{ padding: 12, background: '#f0f5ff', borderRadius: 8, marginBottom: 16 }}>
            <div style={{ fontSize: 13, color: '#595959' }}>
              💡 排班后，用户可在预约视频指导时选择该时段
            </div>
          </div>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" loading={loading}>确认创建</Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Schedule;
