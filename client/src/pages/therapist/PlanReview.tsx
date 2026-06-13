import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, Select, message, Empty, Descriptions, Row, Col, List, Avatar, Tooltip, Divider, Timeline, Progress } from 'antd';
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  UserOutlined,
  ClockCircleOutlined,
  FileDoneOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { planApi, medicalApi } from '../../services';
import dayjs from 'dayjs';

const { TextArea } = Input;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待审核', color: 'orange', icon: <ClockCircleOutlined /> },
  APPROVED: { text: '已通过', color: 'green', icon: <CheckCircleOutlined /> },
  REJECTED: { text: '已驳回', color: 'red', icon: <CloseCircleOutlined /> },
  ACTIVE: { text: '进行中', color: 'blue', icon: <FileDoneOutlined /> },
  COMPLETED: { text: '已完成', color: 'purple', icon: <FileDoneOutlined /> },
};

const PlanReview: React.FC = () => {
  const [plans, setPlans] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [reviewModal, setReviewModal] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [medicalHistories, setMedicalHistories] = useState<any[]>([]);

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const res: any = await planApi.getList();
      setPlans(res || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (plan: any) => {
    try {
      const res: any = await planApi.getDetail(plan.id);
      setSelected(res);
      const mh: any = await medicalApi.getHistories();
      setMedicalHistories(mh || []);
      setDetailModal(true);
    } catch (e) {}
  };

  const openReview = (plan: any, pass: boolean) => {
    setSelected(plan);
    form.resetFields();
    form.setFieldsValue({ pass });
    setReviewModal(true);
  };

  const handleReview = async (values: any) => {
    setSubmitting(true);
    try {
      if (values.pass) {
        await planApi.approve(selected.id, { feedback: values.feedback });
        message.success('计划已通过审核');
      } else {
        await planApi.reject(selected.id, { feedback: values.feedback });
        message.success('已驳回计划');
      }
      setReviewModal(false);
      loadPlans();
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: '用户信息',
      key: 'user',
      width: 180,
      render: (_: any, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar style={{ marginRight: 8, backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={record.user?.avatar} />
          <div>
            <div style={{ fontWeight: 500 }}>{record.user?.name}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{record.user?.phone}</div>
          </div>
        </div>
      ),
    },
    {
      title: '康复目标',
      dataIndex: 'goals',
      key: 'goals',
      ellipsis: true,
      width: 200,
    },
    {
      title: '周期',
      key: 'period',
      width: 180,
      render: (_: any, r: any) => (
        <div>
          <div>{dayjs(r.startDate).format('MM-DD')} ~ {dayjs(r.endDate).format('MM-DD')}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>{r.dailyTasks?.length || 0}天训练</div>
        </div>
      ),
    },
    {
      title: '进度',
      key: 'progress',
      width: 140,
      render: (_: any, r: any) => {
        const total = r.dailyTasks?.length || 0;
        const done = (r.dailyTasks || []).filter((t: any) => t.isCompleted).length;
        const pct = total ? Math.round((done / total) * 100) : 0;
        return <Progress percent={pct} size="small" />;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => {
        const st = statusMap[s];
        return <Tag color={st.color} icon={st.icon}>{st.text}</Tag>;
      },
    },
    {
      title: '提交时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      render: (t: string) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '操作',
      key: 'action',
      width: 220,
      fixed: 'right' as const,
      render: (_: any, record: any) => (
        <>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(record)}>详情</Button>
          {record.status === 'PENDING' && (
            <>
              <Button type="link" size="small" icon={<CheckCircleOutlined />} style={{ color: '#52c41a' }}
                onClick={() => openReview(record, true)}>通过</Button>
              <Button type="link" size="small" danger icon={<CloseCircleOutlined />}
                onClick={() => openReview(record, false)}>驳回</Button>
            </>
          )}
        </>
      ),
    },
  ];

  return (
    <div>
      <Card title={<span className="section-title">📋 康复计划审核</span>}>
        <Table
          columns={columns}
          dataSource={plans}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1100 }}
          locale={{ emptyText: <Empty description="暂无康复计划" /> }}
        />
      </Card>

      <Modal
        title="康复计划详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={900}
        footer={[
          selected?.status === 'PENDING' && (
            <Button key="reject" danger icon={<CloseCircleOutlined />} onClick={() => { setDetailModal(false); openReview(selected, false); }}>
              驳回
            </Button>
          ),
          selected?.status === 'PENDING' && (
            <Button key="approve" type="primary" icon={<CheckCircleOutlined />} onClick={() => { setDetailModal(false); openReview(selected, true); }}>
              通过审核
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
      >
        {selected && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
              <Descriptions.Item label="用户" span={1}>
                <Avatar size={20} style={{ marginRight: 6 }} icon={<UserOutlined />} />
                {selected.user?.name} ({selected.user?.phone})
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selected.status].color}>{statusMap[selected.status].text}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="康复周期" span={2}>
                {dayjs(selected.startDate).format('YYYY-MM-DD')} ~ {dayjs(selected.endDate).format('YYYY-MM-DD')}
                （共{selected.dailyTasks?.length || 0}天）
              </Descriptions.Item>
              <Descriptions.Item label="康复目标" span={2}>{selected.goals}</Descriptions.Item>
              {selected.notes && <Descriptions.Item label="备注" span={2}>{selected.notes}</Descriptions.Item>}
              {selected.feedback && (
                <Descriptions.Item label={selected.status === 'REJECTED' ? '驳回原因' : '审核意见'} span={2}>
                  {selected.feedback}
                </Descriptions.Item>
              )}
            </Descriptions>

            <Divider orientation="left">📅 前7天训练安排</Divider>
            <Timeline
              mode="left"
              items={(selected.dailyTasks || []).slice(0, 7).map((task: any) => ({
                color: task.isCompleted ? 'green' : 'blue',
                children: (
                  <div style={{ padding: 12, background: '#fafafa', borderRadius: 8 }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>第 {task.dayNumber} 天</div>
                    {(task.exercises || []).map((ex: any, i: number) => (
                      <div key={i} style={{ fontSize: 13, color: '#595959' }}>
                        · {ex.name}：{ex.sets}组×{ex.reps}次（{ex.duration}）
                      </div>
                    ))}
                  </div>
                ),
                label: <span style={{ color: '#8c8c8c' }}>{dayjs(selected.startDate).add(task.dayNumber - 1, 'day').format('MM-DD')}</span>,
              }))}
            />
          </div>
        )}
      </Modal>

      <Modal
        title={form.getFieldValue('pass') ? '✅ 通过计划审核' : '❌ 驳回康复计划'}
        open={reviewModal}
        onCancel={() => setReviewModal(false)}
        width={560}
        footer={null}
      >
        <div style={{ marginBottom: 16, padding: 14, borderRadius: 8,
          background: form.getFieldValue('pass') ? '#f6ffed' : '#fff2f0',
          border: form.getFieldValue('pass') ? '1px solid #b7eb8f' : '1px solid #ffccc7'
        }}>
          {form.getFieldValue('pass') ? (
            <div><CheckCircleOutlined style={{ color: '#52c41a', marginRight: 8 }} />通过后计划将立即生效，用户可开始执行康复训练</div>
          ) : (
            <div><ExclamationCircleOutlined style={{ color: '#ff4d4f', marginRight: 8 }} />请填写驳回原因，用户将收到通知并可重新提交计划</div>
          )}
        </div>
        <Form form={form} layout="vertical" onFinish={handleReview}>
          <Form.Item name="pass" hidden><Input /></Form.Item>
          <Form.Item name="feedback" label={form.getFieldValue('pass') ? '审核意见（选填）' : '驳回原因（必填）'}
            rules={!form.getFieldValue('pass') ? [{ required: true, message: '请填写驳回原因' }] : []}>
            <TextArea rows={5} placeholder={form.getFieldValue('pass') ? '请输入对用户的鼓励或调整建议...' : '请详细说明驳回原因及需要修改的内容...'} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setReviewModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {form.getFieldValue('pass') ? '确认通过' : '确认驳回'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default PlanReview;
