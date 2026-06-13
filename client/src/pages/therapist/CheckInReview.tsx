import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Form, Input, message, Empty, Avatar, Row, Col, List, Divider, Progress, Rate, Alert } from 'antd';
import {
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  EyeOutlined,
  UserOutlined,
  CommentOutlined,
  BulbOutlined,
} from '@ant-design/icons';
import { checkinApi } from '../../services';
import dayjs from 'dayjs';

const { TextArea } = Input;

const statusMap: Record<string, { text: string; color: string }> = {
  PENDING: { text: '待审核', color: 'orange' },
  APPROVED: { text: '已通过', color: 'green' },
  NEEDS_CORRECTION: { text: '需纠正', color: 'red' },
};

const CheckInReview: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [reviewModal, setReviewModal] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, [page]);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: any = await checkinApi.getHistory({ page, pageSize });
      setData(res?.items || []);
      setTotal(res?.total || 0);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (id: string) => {
    try {
      const res: any = await checkinApi.getDetail(id);
      setSelected(res);
      setDetailModal(true);
    } catch (e) {}
  };

  const openReview = (record: any, approve: boolean) => {
    setSelected(record);
    form.resetFields();
    form.setFieldsValue({ approve,
      reviewContent: approve ? '动作执行标准规范，继续保持！' : '请查看纠正建议，调整动作后重新打卡。'
    });
    setReviewModal(true);
  };

  const handleReview = async (values: any) => {
    setSubmitting(true);
    try {
      await checkinApi.review(selected.id, values);
      message.success(values.approve ? '已通过打卡' : '已提交纠正建议');
      setReviewModal(false);
      setDetailModal(false);
      loadData();
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      title: '用户',
      key: 'user',
      width: 160,
      render: (_: any, r: any) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar style={{ marginRight: 8, backgroundColor: '#52c41a' }} icon={<UserOutlined />} src={r.user?.avatar} />
          <div>
            <div style={{ fontWeight: 500 }}>{r.user?.name}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>第{r.task?.dayNumber}天</div>
          </div>
        </div>
      ),
    },
    {
      title: '打卡时间',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      width: 160,
      render: (t: string) => dayjs(t).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: '照片数',
      key: 'photos',
      width: 80,
      render: (_: any, r: any) => <Tag color="blue">{r.photos?.length || 0}张</Tag>,
    },
    {
      title: 'AI自动分析',
      dataIndex: 'autoAnalysis',
      key: 'autoAnalysis',
      ellipsis: true,
    },
    {
      title: '纠正提示',
      dataIndex: 'correctionTip',
      key: 'correctionTip',
      ellipsis: true,
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (s: string) => {
        const st = statusMap[s];
        return <Tag color={st.color}>{st.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right' as const,
      render: (_: any, r: any) => (
        <>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(r.id)}>详情</Button>
          {r.status === 'PENDING' && (
            <>
              <Button type="link" size="small" icon={<CheckCircleOutlined />} style={{ color: '#52c41a' }}
                onClick={() => openReview(r, true)}>通过</Button>
              <Button type="link" size="small" danger icon={<ExclamationCircleOutlined />}
                onClick={() => openReview(r, false)}>纠正</Button>
            </>
          )}
        </>
      ),
    },
  ];

  const pendingCount = data.filter(d => d.status === 'PENDING').length;
  const approvedCount = data.filter(d => d.status === 'APPROVED').length;

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}><Card className="stat-card"><div className="card-title">总打卡</div><div className="card-value">{total}</div></Card></Col>
        <Col span={6}><Card className="stat-card"><div className="card-title">待审核</div><div className="card-value" style={{color:'#faad14'}}>{pendingCount}</div></Card></Col>
        <Col span={6}><Card className="stat-card"><div className="card-title">已通过</div><div className="card-value" style={{color:'#52c41a'}}>{approvedCount}</div></Card></Col>
        <Col span={6}><Card className="stat-card"><div className="card-title">需纠正</div><div className="card-value" style={{color:'#ff4d4f'}}>{total - pendingCount - approvedCount}</div></Card></Col>
      </Row>

      <Card title={<span className="section-title">📸 打卡记录审核</span>}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          scroll={{ x: 1200 }}
          pagination={{ current: page, pageSize, total, onChange: setPage }}
          locale={{ emptyText: <Empty description="暂无打卡记录" /> }}
        />
      </Card>

      <Modal
        title="打卡详情 - 康复师审核"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={800}
        footer={[
          selected?.status === 'PENDING' && (
            <Button key="correct" danger icon={<ExclamationCircleOutlined />} onClick={() => openReview(selected, false)}>
              需要纠正
            </Button>
          ),
          selected?.status === 'PENDING' && (
            <Button key="approve" type="primary" icon={<CheckCircleOutlined />} onClick={() => openReview(selected, true)}>
              通过审核
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
      >
        {selected && (
          <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Card size="small">
                  <Avatar style={{ marginRight: 8 }} icon={<UserOutlined />} />
                  <strong>{selected.user?.name}</strong>
                  <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                    第{selected.task?.dayNumber}天 · {dayjs(selected.checkInTime).format('YYYY-MM-DD HH:mm')}
                  </div>
                </Card>
              </Col>
              <Col span={12}>
                <Card size="small">
                  <Tag color={statusMap[selected.status].color} style={{ fontSize: 14 }}>{statusMap[selected.status].text}</Tag>
                </Card>
              </Col>
            </Row>

            <Divider orientation="left">🤖 AI 自动分析结果</Divider>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col span={12}>
                <Alert message="动作分析" description={selected.autoAnalysis} type="info" showIcon />
              </Col>
              <Col span={12}>
                {selected.correctionTip ? (
                  <Alert message="初步建议" description={selected.correctionTip} type="warning" showIcon />
                ) : (
                  <Alert message="暂无纠正提示" type="default" showIcon />
                )}
              </Col>
            </Row>

            <Divider orientation="left">📷 用户上传的动作照片</Divider>
            <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
              {(selected.photos || []).map((p: string, i: number) => (
                <Col span={8} key={i}>
                  <div style={{
                    width: '100%', height: 140, background: '#f5f7fa', borderRadius: 10,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48,
                    border: '1px dashed #d9d9d9'
                  }}>🖼️</div>
                  <div style={{ textAlign: 'center', fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                    照片 {i + 1} - {p}
                  </div>
                </Col>
              ))}
            </Row>

            <Divider orientation="left">💬 康复师审核记录</Divider>
            {selected.reviews?.length > 0 ? (
              <List
                dataSource={selected.reviews}
                renderItem={(r: any) => (
                  <List.Item style={{ padding: 16, background: '#f6ffed', borderRadius: 8 }}>
                    <List.Item.Meta
                      avatar={<Avatar style={{ backgroundColor: '#52c41a' }} icon={<UserOutlined />} />}
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>{r.therapist?.name}</strong> <Tag color="blue">{r.therapist?.title}</Tag></span>
                          <span style={{ fontSize: 12, color: '#8c8c8c' }}>{dayjs(r.createdAt).format('YYYY-MM-DD HH:mm')}</span>
                        </div>
                      }
                      description={
                        <div>
                          <div><CommentOutlined /> {r.reviewContent}</div>
                          {r.correctionTip && (
                            <div style={{ marginTop: 8, padding: 10, background: '#fffbe6', borderRadius: 6 }}>
                              <BulbOutlined style={{ color: '#faad14' }} /> <strong>纠正建议：</strong>{r.correctionTip}
                            </div>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ padding: 30, textAlign: 'center', color: '#8c8c8c', background: '#fafafa', borderRadius: 8 }}>
                暂无审核记录，等待您的专业意见...
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title={form.getFieldValue('approve') ? '✅ 通过打卡审核' : '⚠️ 提交纠正建议'}
        open={reviewModal}
        onCancel={() => setReviewModal(false)}
        width={560}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleReview}>
          <Form.Item name="approve" hidden><Input /></Form.Item>
          <Form.Item name="reviewContent" label="审核评语" rules={[{ required: true, message: '请填写审核评语' }]}>
            <TextArea rows={4} placeholder="请输入您的专业评价..." />
          </Form.Item>
          {!form.getFieldValue('approve') && (
            <Form.Item name="correctionTip" label="纠正建议" rules={[{ required: true, message: '请填写纠正建议' }]}>
              <TextArea rows={4} placeholder="请详细说明需要纠正的动作要点和改进建议..." />
            </Form.Item>
          )}
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setReviewModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" loading={submitting}>
              {form.getFieldValue('approve') ? '确认通过' : '提交建议'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CheckInReview;
