import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Empty, Image, Row, Col, List, Avatar, Descriptions, Divider } from 'antd';
import { EyeOutlined, CheckCircleOutlined, ExclamationCircleOutlined, ClockCircleOutlined, CommentOutlined, UserOutlined } from '@ant-design/icons';
import { checkinApi } from '../../services';
import dayjs from 'dayjs';

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待审核', color: 'orange', icon: <ClockCircleOutlined /> },
  APPROVED: { text: '已通过', color: 'green', icon: <CheckCircleOutlined /> },
  NEEDS_CORRECTION: { text: '需纠正', color: 'red', icon: <ExclamationCircleOutlined /> },
};

const CheckInHistory: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(10);
  const [loading, setLoading] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);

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

  const columns = [
    {
      title: '打卡日期',
      dataIndex: 'checkInTime',
      key: 'checkInTime',
      width: 160,
      render: (t: string) => (
        <div>
          <div style={{ fontWeight: 500 }}>{dayjs(t).format('YYYY-MM-DD')}</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>{dayjs(t).format('HH:mm')}</div>
        </div>
      ),
    },
    {
      title: '任务信息',
      key: 'task',
      render: (_: any, record: any) => (
        <div>
          <div>第 {record.task?.dayNumber} 天训练</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            共 {(record.task?.exercises || []).length} 个动作
          </div>
        </div>
      ),
    },
    {
      title: '照片',
      dataIndex: 'photos',
      key: 'photos',
      width: 100,
      render: (p: string[]) => (
        <Tag color="blue">{p?.length || 0} 张</Tag>
      ),
    },
    {
      title: 'AI分析',
      dataIndex: 'autoAnalysis',
      key: 'autoAnalysis',
      ellipsis: true,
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
      title: '康复师审核',
      key: 'review',
      width: 140,
      render: (_: any, record: any) => (
        record.reviews?.length > 0 ? (
          <div>
            <Avatar size={24} icon={<UserOutlined />} style={{ marginRight: 6 }} />
            <span>{record.reviews[0]?.therapist?.name}</span>
          </div>
        ) : <Tag color="default">待审核</Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_: any, record: any) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => handleView(record.id)}>
          详情
        </Button>
      ),
    },
  ];

  const stats = {
    total,
    approved: data.filter(d => d.status === 'APPROVED').length,
    pending: data.filter(d => d.status === 'PENDING').length,
    correction: data.filter(d => d.status === 'NEEDS_CORRECTION').length,
  };

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <div className="card-title">累计打卡</div>
            <div className="card-value" style={{ color: '#1677ff' }}>{total}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>次</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <div className="card-title">已通过</div>
            <div className="card-value" style={{ color: '#52c41a' }}>{stats.approved}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>次</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <div className="card-title">待审核</div>
            <div className="card-value" style={{ color: '#faad14' }}>{stats.pending}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>次</div>
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <div className="card-title">需纠正</div>
            <div className="card-value" style={{ color: '#ff4d4f' }}>{stats.correction}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>次</div>
          </Card>
        </Col>
      </Row>

      <Card title={<span className="section-title">📊 打卡历史记录</span>}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            current: page,
            pageSize,
            total,
            onChange: setPage,
            showSizeChanger: false,
          }}
          locale={{ emptyText: <Empty description="暂无打卡记录" /> }}
        />
      </Card>

      <Modal
        title="打卡详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={<Button onClick={() => setDetailModal(false)}>关闭</Button>}
        width={800}
      >
        {selected && (
          <div>
            <Descriptions bordered column={2} style={{ marginBottom: 20 }}>
              <Descriptions.Item label="打卡时间">
                {dayjs(selected.checkInTime).format('YYYY-MM-DD HH:mm')}
              </Descriptions.Item>
              <Descriptions.Item label="状态">
                <Tag color={statusMap[selected.status].color}>
                  {statusMap[selected.status].text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="训练天数">第 {selected.task?.dayNumber} 天</Descriptions.Item>
              <Descriptions.Item label="照片数量">{(selected.photos || []).length} 张</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">🤖 AI 自动分析</Divider>
            <div style={{ padding: 16, background: '#e6f7ff', borderRadius: 8, marginBottom: 20 }}>
              <div style={{ marginBottom: 8 }}><strong>动作分析：</strong>{selected.autoAnalysis}</div>
              {selected.correctionTip && (
                <div><strong>纠正建议：</strong>{selected.correctionTip}</div>
              )}
            </div>

            <Divider orientation="left">📷 打卡照片</Divider>
            <Row gutter={[12, 12]} style={{ marginBottom: 20 }}>
              {(selected.photos || []).map((p: string, idx: number) => (
                <Col span={8} key={idx}>
                  <div style={{
                    width: '100%', height: 120, background: '#f5f7fa', borderRadius: 8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 48,
                  }}>
                    🖼️
                  </div>
                  <div style={{ textAlign: 'center', marginTop: 4, fontSize: 12, color: '#8c8c8c' }}>
                    {p}
                  </div>
                </Col>
              ))}
              {(selected.photos || []).length === 0 && (
                <Col span={24} style={{ textAlign: 'center', color: '#8c8c8c', padding: 20 }}>
                  暂无照片
                </Col>
              )}
            </Row>

            <Divider orientation="left">👨‍⚕️ 康复师审核意见</Divider>
            {selected.reviews?.length > 0 ? (
              <List
                dataSource={selected.reviews}
                renderItem={(review: any) => (
                  <List.Item style={{ padding: 16, background: '#fafafa', borderRadius: 8, marginBottom: 8 }}>
                    <List.Item.Meta
                      avatar={<Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} />}
                      title={
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>
                            <strong>{review.therapist?.name}</strong>
                            <Tag color="blue" style={{ marginLeft: 8 }}>{review.therapist?.title}</Tag>
                          </span>
                          <span style={{ fontSize: 12, color: '#8c8c8c' }}>
                            {dayjs(review.createdAt).format('YYYY-MM-DD HH:mm')}
                          </span>
                        </div>
                      }
                      description={
                        <div>
                          <div style={{ marginBottom: 8 }}>
                            <CommentOutlined style={{ marginRight: 4 }} />
                            {review.reviewContent}
                          </div>
                          {review.correctionTip && (
                            <div style={{ padding: 12, background: '#fffbe6', borderRadius: 6 }}>
                              💡 <strong>纠正建议：</strong>{review.correctionTip}
                            </div>
                          )}
                        </div>
                      }
                    />
                  </List.Item>
                )}
              />
            ) : (
              <div style={{ textAlign: 'center', padding: 24, color: '#8c8c8c', background: '#fafafa', borderRadius: 8 }}>
                <ClockCircleOutlined style={{ fontSize: 32 }} />
                <div style={{ marginTop: 8 }}>康复师正在审核中，请耐心等待...</div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CheckInHistory;
