import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Table, Tag, Avatar, Empty, Button, Modal, Descriptions, Alert, List, Divider, Input, Tooltip } from 'antd';
import {
  WarningOutlined,
  CheckCircleOutlined,
  TrophyOutlined,
  ExclamationCircleOutlined,
  RiseOutlined,
  ArrowUpOutlined,
  UserOutlined,
  SearchOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { dashboardApi } from '../../services';
import dayjs from 'dayjs';

const UserProgress: React.FC = () => {
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [detailModal, setDetailModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [activeUsers, setActiveUsers] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: any = await dashboardApi.getUserProgress();
      setProgress(res);
      setActiveUsers(res?.lowProgressUsers || []);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = (user: any) => {
    setSelectedUser(user);
    setDetailModal(true);
  };

  const getLevelInfo = (level: string) => {
    const map: Record<string, { text: string; color: string; icon: string }> = {
      NORMAL: { text: '普通', color: 'default', icon: '👤' },
      SILVER: { text: '银卡', color: 'silver', icon: '🥈' },
      GOLD: { text: '金卡', color: 'gold', icon: '🥇' },
    };
    return map[level] || map.NORMAL;
  };

  const distributionData = progress?.distribution || {};
  const total = Object.values(distributionData).reduce((a, b) => a + (b as number), 0) || 0;

  const tableData = Array.isArray(activeUsers) ? activeUsers : [];

  const columns = [
    {
      title: '用户信息',
      key: 'user',
      width: 200,
      render: (_: any, r: any) => {
        const level = getLevelInfo(r.user?.memberLevel || 'NORMAL');
        return (
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Avatar style={{ marginRight: 10, backgroundColor: r.percent < 30 ? '#ff4d4f' : '#1677ff' }}
              icon={<UserOutlined />} src={r.user?.avatar} size={40}
            />
            <div>
              <div style={{ fontWeight: 600 }}>{r.user?.name}</div>
              <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                {level.icon} {level.text} · {r.user?.phone}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      title: '康复进度',
      key: 'progress',
      width: 240,
      render: (_: any, r: any) => {
        const color = r.percent >= 75 ? '#52c41a' : r.percent >= 50 ? '#1677ff' : r.percent >= 25 ? '#faad14' : '#ff4d4f';
        return (
          <div>
            <Progress percent={r.percent} strokeColor={color} />
            <div style={{ fontSize: 12, color: '#8c8c8c', textAlign: 'right' }}>
              已完成 {r.completed}/{r.total} 天
            </div>
          </div>
        );
      },
    },
    {
      title: '连续打卡',
      dataIndex: ['user', 'continuousDays'],
      key: 'continuousDays',
      width: 120,
      render: (d: number) => (
        <span style={{ color: d < 7 ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}>
          {d || 0} 天 {d < 7 && <ExclamationCircleOutlined />}
        </span>
      ),
    },
    {
      title: '风险等级',
      key: 'risk',
      width: 120,
      render: (_: any, r: any) => {
        let text, color;
        if (r.percent < 25 || (r.user?.continuousDays || 0) < 7) {
          text = '高风险'; color = 'red';
        } else if (r.percent < 50) {
          text = '中风险'; color = 'orange';
        } else {
          text = '低风险'; color = 'green';
        }
        return <Tag color={color} style={{ fontSize: 13 }}>{text}</Tag>;
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_: any, r: any) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => handleView(r)}>
          干预建议
        </Button>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <Card title={<span className="section-title">📊 用户康复进度分布</span>}>
            {Object.keys(distributionData).length > 0 ? (
              <Row gutter={[16, 16]}>
                {Object.entries(distributionData).map(([range, count]) => {
                  const colors: Record<string, any> = {
                    '0-25%': { bg: '#fff2f0', bar: '#ff4d4f', icon: <ExclamationCircleOutlined /> },
                    '25-50%': { bg: '#fff7e6', bar: '#faad14', icon: <WarningOutlined /> },
                    '50-75%': { bg: '#e6f7ff', bar: '#1677ff', icon: <RiseOutlined /> },
                    '75-100%': { bg: '#f6ffed', bar: '#52c41a', icon: <CheckCircleOutlined /> },
                    '100%': { bg: '#f9f0ff', bar: '#722ed1', icon: <TrophyOutlined /> },
                  };
                  const c = colors[range] || colors['0-25%'];
                  const pct = Math.round(((count as number) / total) * 100);
                  return (
                    <Col span={Math.floor(24 / Object.keys(distributionData).length)} key={range}>
                      <div style={{ padding: 20, background: c.bg, borderRadius: 12, textAlign: 'center' }}>
                        <div style={{ color: c.bar, fontSize: 32 }}>{c.icon}</div>
                        <div style={{ fontSize: 13, color: '#595959', marginTop: 8 }}>进度 {range}</div>
                        <div style={{ fontSize: 36, fontWeight: 700, color: c.bar, marginTop: 4 }}>{count as number}</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>用户数 ({pct}%)</div>
                        <Progress percent={pct} size="small" showInfo={false} strokeColor={c.bar} style={{ marginTop: 8 }} />
                      </div>
                    </Col>
                  );
                })}
              </Row>
            ) : <Empty />}
          </Card>

          <Card
            title={
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="section-title">👥 重点关注用户（康复进度低于30%）</span>
                <Input
                  placeholder="搜索用户姓名"
                  prefix={<SearchOutlined />}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  style={{ width: 200 }}
                  allowClear
                />
              </div>
            }
            style={{ marginTop: 24 }}
            extra={<span style={{ color: '#8c8c8c' }}>共 {tableData.length} 位用户</span>}
          >
            <Table
              columns={columns}
              dataSource={tableData.filter((u) => !searchText || u.user?.name?.includes(searchText))}
              rowKey={(r) => r.userId || r.user?.id}
              loading={loading}
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: <Empty description="暂无低进度用户，用户康复情况良好！" /> }}
            />
          </Card>
        </Col>

        <Col span={8}>
          <Card title={<span className="section-title">🤕 损伤类型分布</span>}>
            {progress?.injuryDistribution?.length > 0 ? (
              <List
                dataSource={progress.injuryDistribution.slice(0, 8)}
                renderItem={(item: any, idx) => {
                  const max = Math.max(...progress.injuryDistribution.map((i: any) => i._count?.injuryType || 1));
                  const width = Math.max(10, Math.round(((item._count?.injuryType || 1) / max) * 100));
                  const colors = ['#1677ff', '#52c41a', '#faad14', '#722ed1', '#eb2f96', '#13c2c2', '#fa541c', '#2f54eb'];
                  return (
                    <List.Item style={{ padding: '8px 0' }}>
                      <List.Item.Meta
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontWeight: 500 }}>{item.injuryType}</span>
                            <span style={{ color: colors[idx % colors.length], fontWeight: 600 }}>
                              {item._count?.injuryType || 0} 人
                            </span>
                          </div>
                        }
                        description={
                          <div style={{
                            height: 8, background: '#f0f0f0', borderRadius: 4, overflow: 'hidden',
                          }}>
                            <div style={{
                              width: `${width}%`,
                              height: '100%',
                              background: colors[idx % colors.length],
                              borderRadius: 4,
                            }} />
                          </div>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            ) : <Empty />}
          </Card>

          <Card title={<span className="section-title">💡 系统干预建议</span>} style={{ marginTop: 24 }}>
            {progress?.suggestions?.length > 0 ? (
              <Alert
                type="warning"
                showIcon
                icon={<RiseOutlined />}
                message="运营干预建议"
                description={
                  <List
                    dataSource={progress.suggestions}
                    renderItem={(s: string, i) => (
                      <List.Item style={{ padding: '8px 0' }}>
                        <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                          <Tag color={i === 0 ? 'red' : i === 1 ? 'orange' : 'blue'} style={{ flexShrink: 0 }}>
                            建议 {i + 1}
                          </Tag>
                          <span style={{ flex: 1 }}>{s}</span>
                        </div>
                      </List.Item>
                    )}
                  />
                }
              />
            ) : (
              <Alert
                type="success"
                showIcon
                message="运营状况良好"
                description="当前用户康复进度分布正常，暂无特殊干预建议。"
              />
            )}
          </Card>
        </Col>
      </Row>

      <Modal
        title="用户康复进度详情 & 干预建议"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={640}
        footer={<Button onClick={() => setDetailModal(false)}>关闭</Button>}
      >
        {selectedUser && (
          <div>
            <div style={{ padding: 16, background: '#fafafa', borderRadius: 10, marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Avatar size={56} style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={selectedUser.user?.avatar} />
                <div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>{selectedUser.user?.name}</div>
                  <div style={{ color: '#8c8c8c' }}>{selectedUser.user?.phone}</div>
                  <Tag color={getLevelInfo(selectedUser.user?.memberLevel || 'NORMAL').color} style={{ marginTop: 4 }}>
                    {getLevelInfo(selectedUser.user?.memberLevel || 'NORMAL').icon}
                    {getLevelInfo(selectedUser.user?.memberLevel || 'NORMAL').text}会员
                  </Tag>
                </div>
              </div>
            </div>

            <Descriptions bordered column={2} size="small" style={{ marginBottom: 16 }}>
              <Descriptions.Item label="康复进度">
                <Progress percent={selectedUser.percent} size="small"
                  strokeColor={selectedUser.percent < 30 ? '#ff4d4f' : '#1677ff'}
                />
              </Descriptions.Item>
              <Descriptions.Item label="连续打卡">
                <span style={{ color: (selectedUser.user?.continuousDays || 0) < 7 ? '#ff4d4f' : '#52c41a', fontWeight: 600 }}>
                  {selectedUser.user?.continuousDays || 0} 天
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="已完成训练" span={1}>
                {selectedUser.completed} 天
              </Descriptions.Item>
              <Descriptions.Item label="计划总天数" span={1}>
                {selectedUser.total} 天
              </Descriptions.Item>
            </Descriptions>

            <Divider orientation="left">📋 推荐干预措施</Divider>
            <div>
              <div style={{ padding: 14, background: '#fff2f0', borderRadius: 8, marginBottom: 10 }}>
                <div style={{ color: '#ff4d4f', fontWeight: 600, marginBottom: 6 }}>
                  <ExclamationCircleOutlined /> 问题诊断
                </div>
                <div style={{ fontSize: 14 }}>
                  {(selectedUser.user?.continuousDays || 0) < 7 ? '用户连续打卡天数不足，可能存在训练中断或积极性问题。' : ''}
                  {selectedUser.percent < 25 ? '康复进度远低于预期，需重点关注。' : '康复进度低于平均水平，建议加强督促。'}
                </div>
              </div>
              <div style={{ padding: 14, background: '#e6f7ff', borderRadius: 8 }}>
                <div style={{ color: '#1677ff', fontWeight: 600, marginBottom: 6 }}>
                  <ArrowUpOutlined /> 干预建议
                </div>
                <ul style={{ paddingLeft: 20, margin: 0 }}>
                  <li style={{ marginBottom: 6 }}>安排康复师主动联系用户，了解训练困难</li>
                  <li style={{ marginBottom: 6 }}>发送激励推送消息，提醒坚持打卡</li>
                  <li style={{ marginBottom: 6 }}>建议调整康复方案，降低初期难度</li>
                  <li>安排一次免费视频指导，提高用户参与度</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default UserProgress;
