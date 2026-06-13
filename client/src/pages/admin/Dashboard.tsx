import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, List, Tag, Avatar, Empty, Button, Divider, Alert, Tooltip } from 'antd';
import {
  TeamOutlined,
  FileTextOutlined,
  CameraOutlined,
  VideoCameraOutlined,
  CrownOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ArrowUpOutlined,
  WarningOutlined,
  UserOutlined,
  ExclamationCircleOutlined,
  RiseOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { dashboardApi } from '../../services';
import dayjs from 'dayjs';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [overview, setOverview] = useState<any>({});
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [o, p]: any = await Promise.all([
        dashboardApi.getOverview(),
        dashboardApi.getUserProgress(),
      ]);
      setOverview(o || {});
      setProgress(p);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: '注册用户总数', value: overview.totalUsers, icon: <TeamOutlined />, color: '#1677ff', suffix: '人' },
    { title: '康复师总数', value: overview.totalTherapists, icon: <UserOutlined />, color: '#52c41a', suffix: '人' },
    { title: '康复计划总数', value: overview.totalPlans, icon: <FileTextOutlined />, color: '#722ed1', suffix: '个' },
    { title: '进行中方案', value: overview.activePlans, icon: <CheckCircleOutlined />, color: '#faad14', suffix: '个' },
    { title: '今日打卡数', value: overview.todayCheckIns, icon: <CameraOutlined />, color: '#13c2c2', suffix: '次' },
    { title: '待审核打卡', value: overview.pendingCheckIns, icon: <ClockCircleOutlined />, color: '#eb2f96', suffix: '次' },
    { title: '今日视频预约', value: overview.todayAppointments, icon: <VideoCameraOutlined />, color: '#fa541c', suffix: '场' },
    { title: '待审核方案', value: overview.pendingPlans, icon: <ExclamationCircleOutlined />, color: '#a0d911', suffix: '个' },
  ];

  const getLevelInfo = (level: string) => {
    const map: Record<string, { text: string; color: string }> = {
      NORMAL: { text: '普通', color: 'default' },
      SILVER: { text: '银卡', color: 'silver' },
      GOLD: { text: '金卡', color: 'gold' },
    };
    return map[level] || map.NORMAL;
  };

  return (
    <div>
      <Row gutter={[16, 16]}>
        {statCards.map((card, i) => (
          <Col span={3} key={i}>
            <Card className="stat-card" hoverable>
              <Row align="middle" justify="space-between">
                <Col>
                  <div className="card-title">{card.title}</div>
                  <div style={{ marginTop: 4 }}>
                    <span className="card-value" style={{ color: card.color, fontSize: 22 }}>
                      {card.value || 0}
                    </span>
                    <span style={{ fontSize: 12, color: '#8c8c8c', marginLeft: 4 }}>{card.suffix}</span>
                  </div>
                </Col>
                <div style={{
                  width: 40, height: 40, borderRadius: 10,
                  background: card.color + '22', color: card.color,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 20,
                }}>
                  {card.icon}
                </div>
              </Row>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 0 }}>
        <Col span={16}>
          <Card
            title={<span className="section-title">📊 会员分布</span>}
            extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/admin/member')}>会员详情</Button>}
            style={{ marginTop: 24 }}
          >
            <Row gutter={[24, 16]}>
              <Col span={8}>
                <Card size="small" style={{ background: '#fafafa', textAlign: 'center' }}>
                  <div style={{ fontSize: 36 }}>👤</div>
                  <div className="card-title">普通会员</div>
                  <div className="card-value" style={{ color: '#8c8c8c' }}>
                    {(overview.totalUsers || 0) - (overview.silverMembers || 0) - (overview.goldMembers || 0)}
                  </div>
                  <Progress
                    percent={overview.totalUsers ? Math.round(((overview.totalUsers - overview.silverMembers - overview.goldMembers) / overview.totalUsers) * 100) : 0}
                    size="small"
                    showInfo={false}
                    strokeColor="#8c8c8c"
                    style={{ marginTop: 8 }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" style={{ background: 'linear-gradient(135deg, #bdc3c733 0%, #95a5a633 100%)', textAlign: 'center' }}>
                  <div style={{ fontSize: 36 }}>🥈</div>
                  <div className="card-title">银卡会员</div>
                  <div className="card-value" style={{ color: '#95a5a6' }}>{overview.silverMembers || 0}</div>
                  <Progress
                    percent={overview.totalUsers ? Math.round((overview.silverMembers || 0) / overview.totalUsers * 100) : 0}
                    size="small"
                    showInfo={false}
                    strokeColor="#95a5a6"
                    style={{ marginTop: 8 }}
                  />
                </Card>
              </Col>
              <Col span={8}>
                <Card size="small" style={{ background: 'linear-gradient(135deg, #f6d36533 0%, #fda08533 100%)', textAlign: 'center' }}>
                  <div style={{ fontSize: 36 }}>🥇</div>
                  <div className="card-title">金卡会员</div>
                  <div className="card-value" style={{ color: '#fda085' }}>{overview.goldMembers || 0}</div>
                  <Progress
                    percent={overview.totalUsers ? Math.round((overview.goldMembers || 0) / overview.totalUsers * 100) : 0}
                    size="small"
                    showInfo={false}
                    strokeColor="#fda085"
                    style={{ marginTop: 8 }}
                  />
                </Card>
              </Col>
            </Row>
          </Card>

          <Card
            title={<span className="section-title">📈 康复进度分布</span>}
            extra={<Button type="link" icon={<ArrowRightOutlined />} onClick={() => navigate('/admin/progress')}>用户进度详情</Button>}
            style={{ marginTop: 24 }}
          >
            {progress?.distribution ? (
              <Row gutter={[12, 12]}>
                {Object.entries(progress.distribution).map(([range, count]) => {
                  const colors: Record<string, { bg: string; bar: string }> = {
                    '0-25%': { bg: '#fff2f0', bar: '#ff4d4f' },
                    '25-50%': { bg: '#fff7e6', bar: '#faad14' },
                    '50-75%': { bg: '#e6f7ff', bar: '#1677ff' },
                    '75-100%': { bg: '#f6ffed', bar: '#52c41a' },
                    '100%': { bg: '#f9f0ff', bar: '#722ed1' },
                  };
                  const c = colors[range] || colors['0-25%'];
                  const total = Object.values(progress.distribution).reduce((a, b) => a + (b as number), 0) || 1;
                  return (
                    <Col span={Math.floor(24 / Object.keys(progress.distribution).length)} key={range}>
                      <div style={{ padding: 16, background: c.bg, borderRadius: 12 }}>
                        <div style={{ fontSize: 12, color: '#595959', marginBottom: 4 }}>进度 {range}</div>
                        <div style={{ fontSize: 28, fontWeight: 700, color: c.bar }}>{count as number}</div>
                        <div style={{ fontSize: 12, color: '#8c8c8c' }}>用户数</div>
                        <Progress
                          percent={Math.round(((count as number) / total) * 100)}
                          size="small"
                          showInfo={false}
                          strokeColor={c.bar}
                          style={{ marginTop: 8 }}
                        />
                      </div>
                    </Col>
                  );
                })}
              </Row>
            ) : <Empty />}

            {progress?.suggestions && progress.suggestions.length > 0 && (
              <>
                <Divider orientation="left">💡 智能干预建议</Divider>
                <Alert
                  type="info"
                  showIcon
                  icon={<RiseOutlined />}
                  message="系统分析建议"
                  description={
                    <List
                      dataSource={progress.suggestions}
                      renderItem={(s: string) => (
                        <List.Item>
                          <ArrowUpOutlined style={{ color: '#52c41a', marginRight: 8 }} />
                          {s}
                        </List.Item>
                      )}
                    />
                  }
                  style={{ marginTop: 16 }}
                />
              </>
            )}
          </Card>
        </Col>

        <Col span={8}>
          <Card
            title={<span className="section-title">⚠️ 需关注用户（低进度）</span>}
            style={{ marginTop: 24 }}
          >
            {progress?.lowProgressUsers?.length > 0 ? (
              <List
                dataSource={progress.lowProgressUsers.slice(0, 8)}
                renderItem={(u: any) => {
                  const level = getLevelInfo(u.user?.memberLevel || 'NORMAL');
                  return (
                    <List.Item style={{ padding: '10px 0', borderBottom: '1px solid #f0f0f0' }}>
                      <List.Item.Meta
                        avatar={<Avatar style={{ backgroundColor: '#ff4d4f' }} icon={<UserOutlined />} src={u.user?.avatar} />}
                        title={
                          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span>{u.user?.name}</span>
                            <Tag color={level.color}>{level.text}</Tag>
                          </div>
                        }
                        description={
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span style={{ color: '#8c8c8c' }}>进度 {u.percent}%</span>
                              <span style={{ color: '#ff4d4f' }}>
                                <WarningOutlined /> 连续{u.user?.continuousDays || 0}天
                              </span>
                            </div>
                            <Progress
                              percent={u.percent}
                              size="small"
                              showInfo={false}
                              strokeColor="#ff4d4f"
                              style={{ marginTop: 4 }}
                            />
                          </div>
                        }
                      />
                    </List.Item>
                  );
                }}
              />
            ) : <Empty description="暂无低进度用户，继续保持！" />}
          </Card>

          <Card
            title={<span className="section-title">📅 近7日打卡趋势</span>}
            style={{ marginTop: 24 }}
          >
            {progress?.checkInTrend?.length > 0 ? (
              <div>
                <Row gutter={[8, 8]}>
                  {progress.checkInTrend.map((item: any) => {
                    const max = Math.max(...progress.checkInTrend.map((t: any) => t.count), 1);
                    const height = Math.max(8, Math.round((item.count / max) * 100));
                    return (
                      <Col span={Math.floor(24 / 7)} key={item.date} style={{ textAlign: 'center' }}>
                        <div style={{
                          height: 120, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', marginBottom: 8,
                        }}>
                          <Tooltip title={`${item.count} 次打卡`}>
                            <div style={{
                              width: '60%', height: `${height}px`,
                              background: 'linear-gradient(180deg, #1677ff 0%, #91caff 100%)',
                              borderRadius: '4px 4px 0 0',
                            }} />
                          </Tooltip>
                        </div>
                        <div style={{ fontSize: 11, color: '#8c8c8c' }}>
                          {dayjs(item.date).format('MM-DD')}
                        </div>
                        <div style={{ fontSize: 14, fontWeight: 600, color: '#1677ff' }}>
                          {item.count}
                        </div>
                      </Col>
                    );
                  })}
                </Row>
              </div>
            ) : <Empty />}
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
