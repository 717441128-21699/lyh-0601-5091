import React, { useState, useEffect } from 'react';
import { Card, List, Button, Progress, Modal, Tag, Row, Col, Descriptions, Divider, Avatar, Badge, Empty, Tooltip, message, Statistic, Timeline } from 'antd';
import {
  CrownOutlined,
  CheckOutlined,
  RocketOutlined,
  CalendarOutlined,
  TrophyOutlined,
  GiftOutlined,
  StarOutlined,
  StarFilled,
  UserOutlined,
  SafetyCertificateOutlined,
  VideoCameraOutlined,
  HeartOutlined,
  ArrowUpOutlined,
} from '@ant-design/icons';
import { memberApi } from '../../services';
import { useAuthStore } from '../../store/auth';
import dayjs from 'dayjs';

const levelConfig: Record<string, { name: string; className: string; icon: string; benefits: string[] }> = {
  NORMAL: {
    name: '普通会员',
    className: '',
    icon: '👤',
    benefits: [
      '基础康复计划生成',
      '每周1次免费视频指导',
      '标准康复师匹配',
      'AI动作分析',
    ],
  },
  SILVER: {
    name: '银卡会员',
    className: 'silver',
    icon: '🥈',
    benefits: [
      '无限次一对一视频指导',
      '优先匹配资深康复师',
      '专属客服7x12小时支持',
      '康复资料包免费下载',
      '动作审核优先级提升',
      '所有普通会员权益',
    ],
  },
  GOLD: {
    name: '金卡会员',
    className: 'gold',
    icon: '🥇',
    benefits: [
      '无限次专家级视频指导',
      '优先匹配专家级康复师',
      '1对1专属康复顾问',
      '每月免费复查评估',
      '全套康复资料包',
      '康复设备购买优惠',
      '所有银卡会员权益',
    ],
  },
};

const MemberCenter: React.FC = () => {
  const { user } = useAuthStore();
  const [info, setInfo] = useState<any>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [packageModal, setPackageModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<any>(null);
  const [confirmModal, setConfirmModal] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [i, p]: any = await Promise.all([memberApi.getInfo(), memberApi.getPackages()]);
      setInfo(i);
      setPackages(p || []);
    } catch (e) {}
  };

  const currentLevel = info?.currentLevel || 'NORMAL';
  const currentConfig = levelConfig[currentLevel];
  const progress = info?.progress || { progress: 0, nextLevel: '银卡会员' };

  const handleBuy = (pkg: any) => {
    setSelectedPackage(pkg);
    setConfirmModal(true);
  };

  const handleConfirmUpgrade = async () => {
    setLoading(true);
    try {
      await memberApi.upgrade({
        targetLevel: selectedPackage.level,
        paymentId: 'PAY_' + Date.now(),
      });
      message.success(
        `恭喜您成功升级为${selectedPackage.level === 'SILVER' ? '银卡' : '金卡'}会员！`
      );
      setConfirmModal(false);
      loadData();
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={16}>
          <div className={`member-card ${currentConfig.className}`} style={{ padding: 32 }}>
            <Row gutter={24} align="middle">
              <Col flex="0 0 120px" style={{ textAlign: 'center' }}>
                <Badge
                  count={<CrownOutlined style={{ color: '#ffd700' }} />}
                  offset={[10, -8]}
                >
                  <Avatar size={96} style={{ backgroundColor: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)' }}>
                    <span style={{ fontSize: 48 }}>{currentConfig.icon}</span>
                  </Avatar>
                </Badge>
              </Col>
              <Col flex="1">
                <div style={{ fontSize: 28, fontWeight: 700 }}>{currentConfig.name}</div>
                <div style={{ opacity: 0.9, marginTop: 8, fontSize: 15 }}>
                  <TrophyOutlined /> 连续打卡 <strong>{info?.continuousDays || 0}</strong> 天
                  <span style={{ margin: '0 12px' }}>·</span>
                  <CalendarOutlined /> 累计训练 <strong>{info?.memberDays || 0}</strong> 天
                </div>
                <div style={{ marginTop: 16 }}>
                  {progress.nextLevel !== '—' ? (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
                        <span>升级 {progress.nextLevel} 进度</span>
                        <span><strong>{progress.progress}%</strong></span>
                      </div>
                      <Progress
                        percent={progress.progress}
                        showInfo={false}
                        strokeColor={{ from: '#ffffff', to: '#ffffff' }}
                        trailColor="rgba(255,255,255,0.2)"
                      />
                    </>
                  ) : (
                    <Tag color="gold" style={{ fontSize: 14, padding: '4px 16px' }}>
                      <StarFilled /> 已达到最高等级 - 尊享所有权益
                    </Tag>
                  )}
                </div>
              </Col>
              <Col flex="0 0 160px" style={{ textAlign: 'center' }}>
                <Button
                  type="primary"
                  size="large"
                  icon={<RocketOutlined />}
                  onClick={() => setPackageModal(true)}
                  style={{
                    background: 'rgba(255,255,255,0.95)',
                    color: currentLevel === 'GOLD' ? '#fda085' : currentLevel === 'SILVER' ? '#95a5a6' : '#1677ff',
                    border: 'none',
                    height: 48,
                    fontWeight: 600,
                  }}
                  disabled={currentLevel === 'GOLD'}
                >
                  {currentLevel === 'GOLD' ? '已是最高等级' : '升级会员'}
                </Button>
              </Col>
            </Row>
          </div>

          <Card
            title={<span className="section-title">🎁 我的会员权益</span>}
            style={{ marginTop: 24 }}
          >
            <Row gutter={[24, 16]}>
              {currentConfig.benefits.map((b, i) => (
                <Col span={12} key={i}>
                  <div style={{
                    padding: '14px 16px',
                    background: '#fafafa',
                    borderRadius: 10,
                    display: 'flex',
                    alignItems: 'center',
                  }}>
                    <CheckOutlined style={{ color: '#52c41a', fontSize: 18, marginRight: 12 }} />
                    <span style={{ fontSize: 15 }}>{b}</span>
                  </div>
                </Col>
              ))}
            </Row>
          </Card>

          {packages.length > 0 && (
            <Card
              title={<span className="section-title">💎 会员套餐推荐</span>}
              extra={<Button type="primary" onClick={() => setPackageModal(true)}>查看全部套餐</Button>}
              style={{ marginTop: 24 }}
            >
              <Row gutter={[16, 16]}>
                {packages.slice(0, 3).map((pkg) => (
                  <Col span={8} key={pkg.id}>
                    <div
                      className={`member-card ${levelConfig[pkg.level].className}`}
                      style={{
                        padding: 20,
                        cursor: 'pointer',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                      onClick={() => handleBuy(pkg)}
                    >
                      <div style={{ fontSize: 36, textAlign: 'center' }}>{levelConfig[pkg.level].icon}</div>
                      <div style={{ fontSize: 18, fontWeight: 700, textAlign: 'center', marginTop: 8 }}>
                        {pkg.name}
                      </div>
                      <div style={{ textAlign: 'center', margin: '16px 0' }}>
                        <span style={{ textDecoration: 'line-through', opacity: 0.7, fontSize: 14 }}>
                          ¥{pkg.originalPrice}
                        </span>
                        <div style={{ fontSize: 32, fontWeight: 700, marginTop: 4 }}>
                          ¥{pkg.price}
                          <span style={{ fontSize: 14, fontWeight: 400 }}>/{pkg.duration}</span>
                        </div>
                      </div>
                      <div style={{ flex: 1 }}>
                        {pkg.benefits.slice(0, 3).map((b, i) => (
                          <div key={i} style={{ fontSize: 13, opacity: 0.95, marginBottom: 6 }}>
                            ✓ {b}
                          </div>
                        ))}
                      </div>
                      <Button
                        block
                        style={{
                          marginTop: 12,
                          background: 'rgba(255,255,255,0.9)',
                          border: 'none',
                          fontWeight: 600,
                        }}
                      >
                        立即升级
                      </Button>
                    </div>
                  </Col>
                ))}
              </Row>
            </Card>
          )}
        </Col>

        <Col span={8}>
          <Card title={<span className="section-title">👑 等级特权对比</span>}>
            <Row gutter={[0, 12]}>
              {Object.entries(levelConfig).map(([key, config]) => {
                const isCurrent = key === currentLevel;
                return (
                  <Col span={24} key={key} style={{ marginBottom: 8 }}>
                    <div
                      style={{
                        padding: 16,
                        border: isCurrent ? '2px solid #1677ff' : '1px solid #f0f0f0',
                        borderRadius: 12,
                        background: isCurrent ? '#e6f7ff' : '#fafafa',
                        position: 'relative',
                      }}
                    >
                      {isCurrent && (
                        <Tag color="blue" style={{ position: 'absolute', top: 8, right: 8 }}>当前</Tag>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
                        <span style={{ fontSize: 24, marginRight: 8 }}>{config.icon}</span>
                        <span style={{ fontWeight: 600, fontSize: 16 }}>{config.name}</span>
                      </div>
                      <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                        {config.benefits.length} 项权益
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          </Card>

          <Card title={<span className="section-title">📜 升级记录</span>} style={{ marginTop: 24 }}>
            {info?.upgradeLogs?.length > 0 ? (
              <Timeline
                items={info.upgradeLogs.map((log: any, idx: number) => ({
                  color: log.toLevel === 'GOLD' ? 'gold' : log.toLevel === 'SILVER' ? 'blue' : 'green',
                  children: (
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {levelConfig[log.fromLevel]?.name} → {levelConfig[log.toLevel]?.name}
                      </div>
                      <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 2 }}>
                        {log.reason} · {dayjs(log.createdAt).format('YYYY-MM-DD HH:mm')}
                      </div>
                    </div>
                  ),
                }))}
              />
            ) : (
              <Empty description="暂无升级记录" />
            )}
          </Card>

          <Card title={<span className="section-title">📈 升级攻略</span>} style={{ marginTop: 24 }}>
            <List
              dataSource={[
                { icon: '🎯', title: '每日打卡训练', desc: '每天完成训练任务并打卡，连续打卡自动升级' },
                { icon: '💎', title: '付费升级', desc: '购买会员套餐，立即享受专属权益' },
                { icon: '⭐', title: '邀请好友', desc: '邀请好友注册，双方都能获得会员时长奖励' },
                { icon: '📝', title: '完成阶段评估', desc: '按时完成评估，加快会员升级进度' },
              ]}
              renderItem={(item) => (
                <List.Item style={{ padding: '10px 0' }}>
                  <List.Item.Meta
                    avatar={<span style={{ fontSize: 24 }}>{item.icon}</span>}
                    title={item.title}
                    description={<span style={{ color: '#8c8c8c' }}>{item.desc}</span>}
                  />
                  <ArrowUpOutlined style={{ color: '#52c41a' }} />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      <Modal
        title="💎 会员套餐"
        open={packageModal}
        onCancel={() => setPackageModal(false)}
        width={900}
        footer={null}
      >
        <Row gutter={[16, 16]}>
          {packages.map((pkg) => (
            <Col span={12} key={pkg.id}>
              <div
                className={`member-card ${levelConfig[pkg.level].className}`}
                style={{ padding: 24, cursor: 'pointer' }}
                onClick={() => handleBuy(pkg)}
              >
                <Row align="middle" gutter={16}>
                  <Col flex="0 0 64px">
                    <div style={{ fontSize: 48 }}>{levelConfig[pkg.level].icon}</div>
                  </Col>
                  <Col flex="1">
                    <div style={{ fontSize: 20, fontWeight: 700 }}>{pkg.name}</div>
                    <div style={{ marginTop: 8 }}>
                      <span style={{ textDecoration: 'line-through', opacity: 0.8 }}>¥{pkg.originalPrice}</span>
                      <span style={{ fontSize: 28, fontWeight: 700, marginLeft: 12 }}>¥{pkg.price}</span>
                    </div>
                  </Col>
                </Row>
                <Divider style={{ borderColor: 'rgba(255,255,255,0.2)', margin: '16px 0' }} />
                <div>
                  {pkg.benefits.map((b, i) => (
                    <div key={i} style={{ fontSize: 13, marginBottom: 6 }}>
                      ✓ {b}
                    </div>
                  ))}
                </div>
                <Button
                  block
                  size="large"
                  style={{
                    marginTop: 16,
                    background: 'rgba(255,255,255,0.9)',
                    border: 'none',
                    fontWeight: 600,
                    color: pkg.level === 'GOLD' ? '#fda085' : pkg.level === 'SILVER' ? '#95a5a6' : '#1677ff',
                  }}
                >
                  <GiftOutlined /> 立即升级
                </Button>
              </div>
            </Col>
          ))}
        </Row>
      </Modal>

      <Modal
        title="确认升级"
        open={confirmModal}
        onCancel={() => setConfirmModal(false)}
        footer={[
          <Button key="cancel" onClick={() => setConfirmModal(false)}>取消</Button>,
          <Button key="confirm" type="primary" icon={<SafetyCertificateOutlined />} onClick={handleConfirmUpgrade} loading={loading}>
            确认支付 ¥{selectedPackage?.price}
          </Button>,
        ]}
      >
        {selectedPackage && (
          <Descriptions bordered column={1}>
            <Descriptions.Item label="套餐类型">{selectedPackage.name}</Descriptions.Item>
            <Descriptions.Item label="有效期">{selectedPackage.duration}</Descriptions.Item>
            <Descriptions.Item label="套餐价格">
              <span style={{ textDecoration: 'line-through', color: '#8c8c8c' }}>¥{selectedPackage.originalPrice}</span>
              <span style={{ color: '#ff4d4f', fontSize: 18, fontWeight: 600, marginLeft: 8 }}>
                ¥{selectedPackage.price}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label="包含权益">
              {selectedPackage.benefits.map((b: string, i: number) => (
                <div key={i} style={{ marginBottom: 4 }}>✓ {b}</div>
              ))}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>
    </div>
  );
};

export default MemberCenter;
