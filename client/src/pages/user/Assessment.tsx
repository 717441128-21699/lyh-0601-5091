import React, { useState, useEffect } from 'react';
import { Card, List, Button, Modal, Form, Input, InputNumber, Slider, Result, Radio, Steps, Empty, Tag, Row, Col, Statistic, Alert, Divider, message } from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  PlayCircleOutlined,
  TrophyOutlined,
  FileDoneOutlined,
  RiseOutlined,
} from '@ant-design/icons';
import { assessmentApi, planApi } from '../../services';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Step } = Steps;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  PENDING: { text: '待评估', color: 'orange', icon: <ClockCircleOutlined /> },
  COMPLETED: { text: '已完成', color: 'green', icon: <CheckCircleOutlined /> },
};

const Assessment: React.FC = () => {
  const [list, setList] = useState<any[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [periodicInfo, setPeriodicInfo] = useState<any>(null);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [plans, setPlans] = useState<any[]>([]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [l, p, c]: any = await Promise.all([
        assessmentApi.getList(),
        planApi.getList(),
        assessmentApi.checkPeriodic(),
      ]);
      setList(l || []);
      setPeriodicInfo(c);
      setPlans((p || []).filter((plan: any) => plan.status === 'ACTIVE'));
    } catch (e) {}
  };

  const startAssessment = () => {
    if (plans.length === 0) {
      message.warning('您暂无可评估的康复计划');
      return;
    }
    form.resetFields();
    form.setFieldsValue({ planId: plans[0].id });
    setStep(0);
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    setSubmitting(true);
    try {
      await assessmentApi.submit(values);
      message.success('评估提交成功！康复方案已自动调整');
      setModalVisible(false);
      loadData();
      setStep(0);
    } catch (e) {
    } finally {
      setSubmitting(false);
    }
  };

  const handleView = (item: any) => {
    setSelected(item);
    setDetailModal(true);
  };

  const completed = list.filter(l => l.status === 'COMPLETED').length;
  const pending = list.filter(l => l.status === 'PENDING').length;

  const getScoreColor = (score: number) => {
    if (score >= 80) return '#52c41a';
    if (score >= 60) return '#1677ff';
    if (score >= 40) return '#faad14';
    return '#ff4d4f';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return '优秀';
    if (score >= 60) return '良好';
    if (score >= 40) return '一般';
    return '需加强';
  };

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="总评估次数" value={list.length} valueStyle={{ color: '#1677ff' }} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="已完成" value={completed} valueStyle={{ color: '#52c41a' }} prefix={<CheckCircleOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="待完成" value={pending + (periodicInfo?.needAssessment ? 1 : 0)} valueStyle={{ color: '#faad14' }} prefix={<ClockCircleOutlined />} />
          </Card>
        </Col>
        <Col span={6}>
          <Card className="stat-card">
            <Statistic title="距离下次评估" value={periodicInfo?.nextAssessmentIn || 14} suffix="天" valueStyle={{ color: '#722ed1' }} />
          </Card>
        </Col>
      </Row>

      {periodicInfo?.needAssessment && (
        <Alert
          message="⏰ 阶段评估提醒"
          description={`您已完成 ${periodicInfo?.completedDays || 0} 天训练，已到达两周评估周期，请及时完成阶段评估，系统将根据评估结果动态调整康复方案。`}
          type="warning"
          showIcon
          action={
            <Button type="primary" size="small" onClick={startAssessment}>
              立即评估
            </Button>
          }
          style={{ marginBottom: 24 }}
        />
      )}

      <Card
        title={<span className="section-title">📊 阶段评估记录</span>}
        extra={<Button type="primary" icon={<PlayCircleOutlined />} onClick={startAssessment}>发起评估</Button>}
      >
        {list.length === 0 ? (
          <Empty
            description={
              <div>
                <div style={{ fontSize: 16, marginBottom: 12 }}>暂无评估记录</div>
                <Button type="primary" onClick={startAssessment}>开始第一次评估</Button>
              </div>
            }
          />
        ) : (
          <List
            itemLayout="vertical"
            dataSource={list}
            renderItem={(item) => {
              const st = statusMap[item.status];
              return (
                <List.Item key={item.id} style={{ marginBottom: 16, background: '#fafafa', borderRadius: 12, padding: 20 }}>
                  <Row gutter={24}>
                    <Col flex="1">
                      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 12 }}>
                        <Tag color={st.color} icon={st.icon} style={{ fontSize: 14, padding: '4px 12px' }}>
                          {st.text}
                        </Tag>
                        <span style={{ marginLeft: 12, fontSize: 15 }}>
                          评估日期：{item.assessmentDate ? dayjs(item.assessmentDate).format('YYYY-MM-DD') : '待完成'}
                        </span>
                      </div>

                      {item.status === 'COMPLETED' ? (
                        <Row gutter={[24, 12]}>
                          <Col span={8}>
                            <Card size="small" style={{ background: '#fff2f0' }}>
                              <div style={{ color: '#8c8c8c', fontSize: 13 }}>疼痛评分</div>
                              <div style={{ fontSize: 24, fontWeight: 600, color: getScoreColor(10 - (item.painLevel || 0)) }}>
                                {item.painLevel}/10
                              </div>
                              <div style={{ fontSize: 12, color: '#8c8c8c' }}>{item.painLevel <= 3 ? '轻微' : item.painLevel <= 6 ? '中等' : '严重'}</div>
                            </Card>
                          </Col>
                          <Col span={8}>
                            <Card size="small" style={{ background: '#e6f7ff' }}>
                              <div style={{ color: '#8c8c8c', fontSize: 13 }}>活动度评分</div>
                              <div style={{ fontSize: 24, fontWeight: 600, color: getScoreColor(item.mobilityScore || 0) }}>
                                {item.mobilityScore}分
                              </div>
                              <div style={{ fontSize: 12, color: '#8c8c8c' }}>{getScoreLabel(item.mobilityScore || 0)}</div>
                            </Card>
                          </Col>
                          <Col span={8}>
                            <Card size="small" style={{ background: '#f6ffed' }}>
                              <div style={{ color: '#8c8c8c', fontSize: 13 }}>肌力评分</div>
                              <div style={{ fontSize: 24, fontWeight: 600, color: getScoreColor(item.strengthScore || 0) }}>
                                {item.strengthScore}分
                              </div>
                              <div style={{ fontSize: 12, color: '#8c8c8c' }}>{getScoreLabel(item.strengthScore || 0)}</div>
                            </Card>
                          </Col>
                        </Row>
                      ) : (
                        <div style={{ padding: 20, textAlign: 'center', color: '#8c8c8c' }}>
                          <ClockCircleOutlined style={{ fontSize: 48 }} />
                          <div style={{ marginTop: 8 }}>评估待完成</div>
                        </div>
                      )}

                      {item.suggestions && (
                        <div style={{ marginTop: 16, padding: 14, background: '#f0f5ff', borderRadius: 8 }}>
                          <RiseOutlined style={{ color: '#1677ff', marginRight: 6 }} />
                          <strong>系统建议：</strong>{item.suggestions}
                        </div>
                      )}
                    </Col>
                    <Col flex="0 0 140px" style={{ textAlign: 'center', borderLeft: '1px solid #f0f0f0', paddingLeft: 20 }}>
                      {item.status === 'COMPLETED' && (
                        <div style={{ padding: 20, background: '#f6ffed', borderRadius: 12 }}>
                          <TrophyOutlined style={{ fontSize: 40, color: '#52c41a' }} />
                          <div style={{ marginTop: 8, fontWeight: 600, color: '#52c41a' }}>评估完成</div>
                        </div>
                      )}
                      {item.status === 'PENDING' && (
                        <Button type="primary" block onClick={startAssessment}>
                          开始评估
                        </Button>
                      )}
                      <Button style={{ marginTop: 8 }} block onClick={() => handleView(item)}>
                        查看详情
                      </Button>
                    </Col>
                  </Row>
                </List.Item>
              );
            }}
          />
        )}
      </Card>

      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ marginRight: 12 }}>📋 阶段评估问卷</span>
            <Steps size="small" current={step} style={{ flex: 1, maxWidth: 300 }}>
              <Step title="疼痛评估" />
              <Step title="功能评估" />
              <Step title="综合反馈" />
            </Steps>
          </div>
        }
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setStep(0); }}
        width={640}
        footer={null}
        maskClosable={false}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="planId" hidden>
            <InputNumber />
          </Form.Item>

          {step === 0 && (
            <div>
              <div className="section-title">1. 疼痛评估</div>
              <Form.Item
                name="painLevel"
                label={<strong>当前疼痛程度（0 = 无痛，10 = 最剧烈疼痛）</strong>}
                rules={[{ required: true, message: '请选择疼痛程度' }]}
                initialValue={3}
              >
                <div style={{ padding: '12px 24px' }}>
                  <Slider min={0} max={10} marks={{
                    0: '无痛', 2: '轻微', 4: '中度', 6: '较重', 8: '严重', 10: '剧烈'
                  }} />
                  <div style={{ textAlign: 'center', fontSize: 20, fontWeight: 600, color: '#ff4d4f', marginTop: 8 }}>
                    {form.getFieldValue('painLevel') ?? 3} 分
                  </div>
                </div>
              </Form.Item>
              <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
                <Button type="primary" onClick={() => {
                  if (form.getFieldValue('painLevel') === undefined) {
                    message.warning('请选择疼痛程度');
                    return;
                  }
                  setStep(1);
                }}>下一步 →</Button>
              </Form.Item>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="section-title">2. 功能评估</div>
              <Form.Item
                name="mobilityScore"
                label={<strong>关节活动度评分（0-100）</strong>}
                rules={[{ required: true, message: '请评估活动度' }]}
                initialValue={70}
              >
                <div style={{ padding: '0 24px 12px' }}>
                  <Slider min={0} max={100} marks={{
                    0: '完全受限', 25: '严重受限', 50: '部分受限', 75: '基本正常', 100: '完全正常'
                  }} />
                  <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 600, color: '#1677ff' }}>
                    {form.getFieldValue('mobilityScore') ?? 70} 分
                  </div>
                </div>
              </Form.Item>
              <Form.Item
                name="strengthScore"
                label={<strong>肌肉力量评分（0-100）</strong>}
                rules={[{ required: true, message: '请评估肌力' }]}
                initialValue={65}
              >
                <div style={{ padding: '0 24px 12px' }}>
                  <Slider min={0} max={100} marks={{
                    0: '无力', 25: '很弱', 50: '一般', 75: '较强', 100: '正常'
                  }} />
                  <div style={{ textAlign: 'center', fontSize: 18, fontWeight: 600, color: '#52c41a' }}>
                    {form.getFieldValue('strengthScore') ?? 65} 分
                  </div>
                </div>
              </Form.Item>
              <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
                <Button onClick={() => setStep(0)} style={{ marginRight: 8 }}>← 上一步</Button>
                <Button type="primary" onClick={() => setStep(2)}>下一步 →</Button>
              </Form.Item>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="section-title">3. 综合反馈</div>
              <Form.Item name="notes" label="其他说明（选填）">
                <TextArea rows={4} placeholder="请描述其他情况，如训练感受、异常症状、需要康复师关注的问题等..." />
              </Form.Item>
              <Divider />
              <Alert
                message="评估说明"
                description="提交评估后，系统将自动分析您的康复进展，并根据评估结果动态调整后续康复方案的训练强度和动作安排，确保康复效果最优化。"
                type="info"
                showIcon
                style={{ marginBottom: 20 }}
              />
              <Form.Item style={{ textAlign: 'right', marginBottom: 0 }}>
                <Button onClick={() => setStep(1)} style={{ marginRight: 8 }}>← 上一步</Button>
                <Button type="primary" htmlType="submit" icon={<FileDoneOutlined />} loading={submitting}>
                  提交评估
                </Button>
              </Form.Item>
            </div>
          )}
        </Form>
      </Modal>

      <Modal
        title="评估详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={<Button onClick={() => setDetailModal(false)}>关闭</Button>}
        width={640}
      >
        {selected && (
          <div>
            <Result
              status={selected.status === 'COMPLETED' ? 'success' : 'info'}
              title={selected.status === 'COMPLETED' ? '评估已完成' : '评估待完成'}
              subTitle={selected.assessmentDate ? `评估日期：${dayjs(selected.assessmentDate).format('YYYY-MM-DD')}` : ''}
            />
            {selected.status === 'COMPLETED' && (
              <div>
                <Divider orientation="left">📊 评分详情</Divider>
                <Row gutter={[16, 16]}>
                  <Col span={8} style={{ textAlign: 'center' }}>
                    <Card size="small">
                      <div>疼痛评分</div>
                      <div style={{ fontSize: 28, fontWeight: 600, color: getScoreColor(10 - (selected.painLevel || 0)) }}>
                        {selected.painLevel}/10
                      </div>
                    </Card>
                  </Col>
                  <Col span={8} style={{ textAlign: 'center' }}>
                    <Card size="small">
                      <div>活动度评分</div>
                      <div style={{ fontSize: 28, fontWeight: 600, color: getScoreColor(selected.mobilityScore || 0) }}>
                        {selected.mobilityScore}
                      </div>
                    </Card>
                  </Col>
                  <Col span={8} style={{ textAlign: 'center' }}>
                    <Card size="small">
                      <div>肌力评分</div>
                      <div style={{ fontSize: 28, fontWeight: 600, color: getScoreColor(selected.strengthScore || 0) }}>
                        {selected.strengthScore}
                      </div>
                    </Card>
                  </Col>
                </Row>
                {selected.notes && (
                  <>
                    <Divider orientation="left">📝 用户备注</Divider>
                    <div style={{ padding: 16, background: '#fafafa', borderRadius: 8 }}>{selected.notes}</div>
                  </>
                )}
                {selected.suggestions && (
                  <>
                    <Divider orientation="left">💡 系统建议</Divider>
                    <Alert message={selected.suggestions} type="info" showIcon />
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Assessment;
