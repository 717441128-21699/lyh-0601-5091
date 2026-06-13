import React, { useState, useEffect } from 'react';
import { Card, Table, Tag, Button, Modal, Empty, Avatar, Row, Col, Input, Progress, List, Statistic, Divider, Descriptions } from 'antd';
import { SearchOutlined, UserOutlined, EyeOutlined, FileTextOutlined, CheckCircleOutlined, TrophyOutlined } from '@ant-design/icons';
import { therapistApi, planApi } from '../../services';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';

const Patients: React.FC = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [detailPlans, setDetailPlans] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: any = await therapistApi.getPatients();
      setPatients(res || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (p: any) => {
    setSelected(p);
    try {
      const plans: any = await planApi.getList();
      setDetailPlans(plans.filter((plan: any) => plan.userId === p.user.id));
    } catch (e) {}
    setDetailModal(true);
  };

  const filteredPatients = patients.filter((p) =>
    !searchText || p.user?.name?.includes(searchText) || p.user?.phone?.includes(searchText)
  );

  const getMemberLevelTag = (level: string) => {
    const map: Record<string, { text: string; color: string; icon: string }> = {
      NORMAL: { text: '普通', color: 'default', icon: '👤' },
      SILVER: { text: '银卡', color: 'silver', icon: '🥈' },
      GOLD: { text: '金卡', color: 'gold', icon: '🥇' },
    };
    return map[level] || map.NORMAL;
  };

  const columns = [
    {
      title: '患者信息',
      key: 'user',
      width: 240,
      render: (_: any, r: any) => (
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <Avatar size={44} style={{ marginRight: 12, backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={r.user?.avatar} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{r.user?.name}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c' }}>{r.user?.phone}</div>
          </div>
        </div>
      ),
    },
    {
      title: '会员等级',
      dataIndex: ['user', 'memberLevel'],
      key: 'memberLevel',
      width: 100,
      render: (level: string) => {
        const info = getMemberLevelTag(level);
        return <Tag color={info.color}>{info.icon} {info.text}</Tag>;
      },
    },
    {
      title: '康复方案',
      key: 'plan',
      width: 200,
      render: (_: any, r: any) => (
        <div>
          <div style={{ fontWeight: 500 }}>{r.plan?.goals?.substring(0, 20)}...</div>
          <div style={{ fontSize: 12, color: '#8c8c8c' }}>
            {dayjs(r.plan?.startDate).format('MM-DD')} ~ {dayjs(r.plan?.endDate).format('MM-DD')}
          </div>
        </div>
      ),
    },
    {
      title: '训练进度',
      key: 'progress',
      width: 200,
      render: (_: any, r: any) => {
        const total = r.plan?.totalDays || 0;
        const done = r.plan?.completedDays || 0;
        const pct = total ? Math.round((done / total) * 100) : 0;
        return (
          <div>
            <Progress percent={pct} size="small" />
            <div style={{ fontSize: 12, color: '#8c8c8c', textAlign: 'right' }}>{done}/{total}天</div>
          </div>
        );
      },
    },
    {
      title: '方案状态',
      dataIndex: ['plan', 'status'],
      key: 'status',
      width: 100,
      render: (s: string) => {
        const map: Record<string, { text: string; color: string }> = {
          ACTIVE: { text: '进行中', color: 'green' },
          APPROVED: { text: '已通过', color: 'blue' },
          PENDING: { text: '待审核', color: 'orange' },
          COMPLETED: { text: '已完成', color: 'purple' },
          REJECTED: { text: '已驳回', color: 'red' },
        };
        const info = map[s] || map.PENDING;
        return <Tag color={info.color}>{info.text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, r: any) => (
        <>
          <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => handleView(r)}>
            患者档案
          </Button>
          <Button type="link" size="small" icon={<FileTextOutlined />} onClick={() => navigate('/therapist/checkins')}>
            打卡记录
          </Button>
        </>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="管理患者总数" value={patients.length} valueStyle={{ color: '#1677ff' }} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="进行中方案" value={patients.filter(p => p.plan?.status === 'ACTIVE').length} valueStyle={{ color: '#52c41a' }} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="金卡患者" value={patients.filter(p => p.user?.memberLevel === 'GOLD').length} valueStyle={{ color: '#faad14' }} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="银卡患者" value={patients.filter(p => p.user?.memberLevel === 'SILVER').length} valueStyle={{ color: '#722ed1' }} prefix={<TrophyOutlined />} />
          </Card>
        </Col>
      </Row>

      <Card
        title={<span className="section-title">👥 我的患者列表</span>}
        extra={
          <Input
            placeholder="搜索患者姓名或手机号"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            style={{ width: 280 }}
            allowClear
          />
        }
      >
        <Table
          columns={columns}
          dataSource={filteredPatients}
          rowKey={(r) => r.user.id}
          loading={loading}
          scroll={{ x: 1100 }}
          locale={{ emptyText: <Empty description="暂无患者" /> }}
        />
      </Card>

      <Modal
        title="患者档案详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={800}
        footer={<Button onClick={() => setDetailModal(false)}>关闭</Button>}
      >
        {selected && (
          <div>
            <div style={{ padding: 20, background: 'linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)', borderRadius: 12, marginBottom: 20 }}>
              <Row align="middle" gutter={16}>
                <Col>
                  <Avatar size={72} style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={selected.user?.avatar} />
                </Col>
                <Col flex="1">
                  <div style={{ fontSize: 20, fontWeight: 700 }}>{selected.user?.name}</div>
                  <div style={{ color: '#8c8c8c', marginTop: 4 }}>📱 {selected.user?.phone}</div>
                  <div style={{ marginTop: 8 }}>
                    {(() => {
                      const info = getMemberLevelTag(selected.user?.memberLevel || 'NORMAL');
                      return <Tag color={info.color} style={{ fontSize: 13 }}>{info.icon} {info.text}会员</Tag>;
                    })()}
                  </div>
                </Col>
              </Row>
            </div>

            <Descriptions bordered column={2} size="small" style={{ marginBottom: 20 }}>
              <Descriptions.Item label="当前方案状态">
                <Tag color={selected.plan?.status === 'ACTIVE' ? 'green' : 'blue'}>{selected.plan?.status === 'ACTIVE' ? '进行中' : '其他'}</Tag>
              </Descriptions.Item>
              <Descriptions.Item label="训练进度">
                已完成 {selected.plan?.completedDays || 0} / {selected.plan?.totalDays || 0} 天
              </Descriptions.Item>
              <Descriptions.Item label="方案周期" span={2}>
                {dayjs(selected.plan?.startDate).format('YYYY-MM-DD')} ~ {dayjs(selected.plan?.endDate).format('YYYY-MM-DD')}
              </Descriptions.Item>
              <Descriptions.Item label="康复目标" span={2}>{selected.plan?.goals}</Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">📋 康复方案历史</Divider>
            {detailPlans.length > 0 ? (
              <List
                dataSource={detailPlans}
                renderItem={(plan: any) => {
                  const total = plan.dailyTasks?.length || 0;
                  const done = (plan.dailyTasks || []).filter((t: any) => t.isCompleted).length;
                  return (
                    <List.Item style={{ padding: 14, background: '#fafafa', borderRadius: 8, marginBottom: 8 }}>
                      <List.Item.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>
                              <Tag color={plan.status === 'ACTIVE' ? 'green' : plan.status === 'COMPLETED' ? 'purple' : 'blue'}>
                                {plan.status}
                              </Tag>
                              {dayjs(plan.startDate).format('YYYY-MM-DD')} ~ {dayjs(plan.endDate).format('YYYY-MM-DD')}
                            </span>
                            <span style={{ fontSize: 13, color: '#8c8c8c' }}>{done}/{total} 天 ({Math.round((done / (total || 1)) * 100)}%)</span>
                          </div>
                        }
                        description={
                          <div style={{ marginTop: 8 }}>
                            <Progress percent={Math.round((done / (total || 1)) * 100)} size="small" />
                            <div style={{ fontSize: 13, color: '#595959', marginTop: 4 }}>{plan.goals}</div>
                          </div>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            ) : (
              <Empty description="暂无历史方案" />
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Patients;
