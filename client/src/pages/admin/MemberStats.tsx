import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Table, Tag, Avatar, Empty, Divider, List, Tooltip } from 'antd';
import { PieChartOutlined, BarChartOutlined, CrownOutlined, UserOutlined, FireOutlined } from '@ant-design/icons';
import { dashboardApi } from '../../services';

const MemberStats: React.FC = () => {
  const [memberStats, setMemberStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const res: any = await dashboardApi.getMemberStats();
      setMemberStats(res);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const byLevel = memberStats?.byLevel || { normal: 0, silver: 0, gold: 0 };
  const byDays = memberStats?.byDays || {};
  const total = byLevel.normal + byLevel.silver + byLevel.gold;

  const levelData = [
    {
      name: '普通会员',
      key: 'normal',
      value: byLevel.normal,
      color: '#8c8c8c',
      bg: '#fafafa',
      icon: '👤',
      desc: '基础功能，每周1次视频',
    },
    {
      name: '银卡会员',
      key: 'silver',
      value: byLevel.silver,
      color: '#95a5a6',
      bg: 'linear-gradient(135deg, #bdc3c733 0%, #95a5a633 100%)',
      icon: '🥈',
      desc: '无限次视频，优先匹配资深',
    },
    {
      name: '金卡会员',
      key: 'gold',
      value: byLevel.gold,
      color: '#fda085',
      bg: 'linear-gradient(135deg, #f6d36533 0%, #fda08533 100%)',
      icon: '🥇',
      desc: '无限次专家指导，专属顾问',
    },
  ];

  const daysData = [
    { name: '0-7天', value: byDays['0-7天'] || 0, color: '#ff4d4f', label: '新人阶段' },
    { name: '8-30天', value: byDays['8-30天'] || 0, color: '#faad14', label: '养成期' },
    { name: '31-90天', value: byDays['31-90天'] || 0, color: '#1677ff', label: '成长期' },
    { name: '90天以上', value: byDays['90天以上'] || 0, color: '#52c41a', label: '忠实用户' },
  ];
  const totalDays = daysData.reduce((s, d) => s + d.value, 0) || 1;

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="总用户数" value={total} suffix="人" valueStyle={{ color: '#1677ff' }} prefix={<UserOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="付费会员" value={byLevel.silver + byLevel.gold} suffix="人"
              valueStyle={{ color: '#faad14' }} prefix={<CrownOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="会员付费率"
              value={total ? Math.round(((byLevel.silver + byLevel.gold) / total) * 100) : 0}
              suffix="%" valueStyle={{ color: '#52c41a' }} prefix={<PieChartOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="金卡会员" value={byLevel.gold} suffix="人"
              valueStyle={{ color: '#fda085' }} prefix={<BarChartOutlined />} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[24, 24]} style={{ marginTop: 0 }}>
        <Col span={16}>
          <Card title={<span className="section-title">👑 会员等级分布</span>} style={{ marginTop: 24 }}>
            <Row gutter={[16, 16]}>
              {levelData.map((item) => {
                const pct = total ? Math.round((item.value / total) * 100) : 0;
                return (
                  <Col span={8} key={item.key}>
                    <div style={{
                      padding: 24, borderRadius: 16, background: item.bg,
                      border: `1px solid ${item.color}33`, height: '100%',
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <span style={{ fontSize: 48 }}>{item.icon}</span>
                        <Tooltip title={`${pct}%`}>
                          <Tag color={item.key === 'normal' ? 'default' : item.key} style={{ fontSize: 13, padding: '2px 10px' }}>
                            {pct}%
                          </Tag>
                        </Tooltip>
                      </div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: item.color }}>{item.name}</div>
                      <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>{item.value}</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>用户数</div>
                      <Progress
                        percent={pct}
                        size="small"
                        showInfo={false}
                        strokeColor={item.color}
                        style={{ marginTop: 12 }}
                      />
                      <Divider style={{ margin: '16px 0' }} />
                      <div style={{ fontSize: 13, color: '#595959', lineHeight: 1.6 }}>{item.desc}</div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>

          <Card title={<span className="section-title">🔥 连续打卡天数分布</span>} style={{ marginTop: 24 }}>
            <Row gutter={[16, 16]}>
              {daysData.map((item, i) => {
                const pct = Math.round((item.value / totalDays) * 100);
                return (
                  <Col span={6} key={i}>
                    <div style={{
                      padding: 20, background: item.color + '15',
                      borderRadius: 12, border: `1px solid ${item.color}33`,
                      textAlign: 'center',
                    }}>
                      <FireOutlined style={{ fontSize: 28, color: item.color }} />
                      <div style={{ marginTop: 8, fontSize: 14, color: '#595959' }}>{item.name}</div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>{item.label}</div>
                      <div style={{ fontSize: 28, fontWeight: 700, color: item.color, marginTop: 4 }}>
                        {item.value}
                      </div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>用户 ({pct}%)</div>
                      <Progress
                        percent={pct}
                        size="small"
                        showInfo={false}
                        strokeColor={item.color}
                        style={{ marginTop: 8 }}
                      />
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>
        </Col>

        <Col span={8}>
          <Card title={<span className="section-title">📊 会员等级对比</span>} style={{ marginTop: 24 }}>
            <div style={{ padding: 16, background: '#fafafa', borderRadius: 12 }}>
              <List
                dataSource={[
                  { name: '基础康复计划', normal: true, silver: true, gold: true },
                  { name: 'AI动作分析', normal: true, silver: true, gold: true },
                  { name: '每周1次视频指导', normal: true, silver: false, gold: false },
                  { name: '无限次视频指导', normal: false, silver: true, gold: true },
                  { name: '优先匹配康复师', normal: false, silver: true, gold: true },
                  { name: '优先匹配专家级', normal: false, silver: false, gold: true },
                  { name: '专属客服支持', normal: false, silver: true, gold: true },
                  { name: '1对1康复顾问', normal: false, silver: false, gold: true },
                  { name: '免费复查评估', normal: false, silver: false, gold: true },
                  { name: '全套康复资料包', normal: false, silver: false, gold: true },
                ]}
                renderItem={(item, idx) => (
                  <List.Item style={{ padding: '10px 0', borderBottom: idx < 9 ? '1px solid #f0f0f0' : 'none' }}>
                    <Row style={{ width: '100%' }} align="middle">
                      <Col flex="1">
                        <span style={{ fontSize: 13 }}>{item.name}</span>
                      </Col>
                      <Col span={4} style={{ textAlign: 'center' }}>
                        {item.normal ? <span style={{ color: '#52c41a' }}>✓</span> : <span style={{ color: '#d9d9d9' }}>—</span>}
                      </Col>
                      <Col span={4} style={{ textAlign: 'center' }}>
                        {item.silver ? <span style={{ color: '#52c41a' }}>✓</span> : <span style={{ color: '#d9d9d9' }}>—</span>}
                      </Col>
                      <Col span={4} style={{ textAlign: 'center' }}>
                        {item.gold ? <span style={{ color: '#52c41a' }}>✓</span> : <span style={{ color: '#d9d9d9' }}>—</span>}
                      </Col>
                    </Row>
                  </List.Item>
                )}
                header={
                  <Row style={{ width: '100%', paddingBottom: 8, borderBottom: '2px solid #f0f0f0' }}>
                    <Col flex="1"><strong>权益</strong></Col>
                    <Col span={4} style={{ textAlign: 'center' }}>👤</Col>
                    <Col span={4} style={{ textAlign: 'center' }}>🥈</Col>
                    <Col span={4} style={{ textAlign: 'center' }}>🥇</Col>
                  </Row>
                }
              />
            </div>
          </Card>

          <Card title={<span className="section-title">🎯 运营分析</span>} style={{ marginTop: 24 }}>
            <List
              dataSource={[
                {
                  title: '付费转化分析',
                  desc: `当前付费率 ${total ? Math.round(((byLevel.silver + byLevel.gold) / total) * 100) : 0}%，${byLevel.silver + byLevel.gold > 0 ? '付费用户规模良好' : '建议开展会员推广活动'}`,
                  color: '#1677ff',
                  icon: '📈',
                },
                {
                  title: '用户留存分析',
                  desc: `连续打卡30天以上用户 ${byDays['31-90天'] + byDays['90天以上']} 人，占 ${totalDays ? Math.round(((byDays['31-90天'] + byDays['90天以上']) / totalDays) * 100) : 0}%${(byDays['90天以上'] || 0) > 0 ? '，忠实用户占比健康' : ''}`,
                  color: '#52c41a',
                  icon: '🔄',
                },
                {
                  title: '升级潜力用户',
                  desc: `连续打卡30天以上普通会员有较大升级潜力，建议推送银卡会员优惠活动转化`,
                  color: '#faad14',
                  icon: '🎁',
                },
                {
                  title: '高价值用户维护',
                  desc: `金卡用户 ${byLevel.gold} 人，建议定期回访关怀，确保满意度保持在较高水平`,
                  color: '#fda085',
                  icon: '💎',
                },
              ]}
              renderItem={(item) => (
                <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                  <div style={{ display: 'flex', gap: 12, width: '100%' }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 10, flexShrink: 0,
                      background: item.color + '22', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', fontSize: 20,
                    }}>
                      {item.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, color: item.color, marginBottom: 4 }}>{item.title}</div>
                      <div style={{ fontSize: 13, color: '#595959', lineHeight: 1.6 }}>{item.desc}</div>
                    </div>
                  </div>
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default MemberStats;
