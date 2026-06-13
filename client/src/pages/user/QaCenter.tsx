import React, { useState, useEffect } from 'react';
import { Card, List, Button, Modal, Form, Input, Tag, Empty, Avatar, Tabs, Divider, message, Row, Col } from 'antd';
import {
  MessageOutlined,
  QuestionCircleOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CommentOutlined,
  UserOutlined,
  SendOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons';
import { questionApi } from '../../services';
import { useAuthStore } from '../../store/auth';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { TabPane } = Tabs;

const statusMap: Record<string, { text: string; color: string; icon: React.ReactNode }> = {
  OPEN: { text: '待回复', color: 'orange', icon: <ClockCircleOutlined /> },
  ANSWERED: { text: '已回复', color: 'blue', icon: <CommentOutlined /> },
  CLOSED: { text: '已关闭', color: 'default', icon: <CloseCircleOutlined /> },
};

const QaCenter: React.FC = () => {
  const { user } = useAuthStore();
  const [questions, setQuestions] = useState<any[]>([]);
  const [askModal, setAskModal] = useState(false);
  const [detailModal, setDetailModal] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [form] = Form.useForm();
  const [answerForm] = Form.useForm();
  const [answerModal, setAnswerModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const isTherapist = user?.role === 'THERAPIST';

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const res: any = await questionApi.getList();
      setQuestions(res || []);
    } catch (e) {}
  };

  const handleAsk = () => {
    form.resetFields();
    setAskModal(true);
  };

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      await questionApi.create(values);
      message.success('问题提交成功，康复师会尽快回复');
      setAskModal(false);
      loadData();
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleView = async (id: string) => {
    try {
      const res: any = await questionApi.getDetail(id);
      setSelected(res);
      setDetailModal(true);
    } catch (e) {}
  };

  const handleClose = async (id: string) => {
    Modal.confirm({
      title: '确认关闭问题',
      content: '关闭后将无法继续追加提问，确认关闭吗？',
      onOk: async () => {
        try {
          await questionApi.close(id);
          message.success('问题已关闭');
          loadData();
          setDetailModal(false);
        } catch (e) {}
      },
    });
  };

  const handleAnswer = (q: any) => {
    setSelected(q);
    answerForm.resetFields();
    setAnswerModal(true);
  };

  const handleAnswerSubmit = async (values: any) => {
    if (!selected) return;
    setLoading(true);
    try {
      await questionApi.answer(selected.id, values);
      message.success('回复成功');
      setAnswerModal(false);
      loadData();
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const pendingCount = questions.filter(q => q.status === 'OPEN').length;
  const answeredCount = questions.filter(q => q.status === 'ANSWERED').length;

  return (
    <div>
      <Row gutter={[24, 24]} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card className="stat-card">
            <div className="card-title">总问题数</div>
            <div className="card-value" style={{ color: '#1677ff' }}>{questions.length}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="stat-card">
            <div className="card-title">待回复</div>
            <div className="card-value" style={{ color: '#faad14' }}>{pendingCount}</div>
          </Card>
        </Col>
        <Col span={8}>
          <Card className="stat-card">
            <div className="card-title">已回复</div>
            <div className="card-value" style={{ color: '#52c41a' }}>{answeredCount}</div>
          </Card>
        </Col>
      </Row>

      <Card
        title={<span className="section-title">💬 在线答疑中心</span>}
        extra={
          !isTherapist && (
            <Button type="primary" icon={<QuestionCircleOutlined />} size="large" onClick={handleAsk}>
              我要提问
            </Button>
          )
        }
      >
        <Tabs defaultActiveKey="all">
          <TabPane tab={`全部 (${questions.length})`} key="all">
            <QuestionList
              list={questions}
              onView={handleView}
              onAnswer={handleAnswer}
              onClose={handleClose}
              isTherapist={isTherapist}
              statusMap={statusMap}
            />
          </TabPane>
          <TabPane tab={`待回复 (${pendingCount})`} key="open">
            <QuestionList
              list={questions.filter(q => q.status === 'OPEN')}
              onView={handleView}
              onAnswer={handleAnswer}
              onClose={handleClose}
              isTherapist={isTherapist}
              statusMap={statusMap}
            />
          </TabPane>
          <TabPane tab={`已回复 (${answeredCount})`} key="answered">
            <QuestionList
              list={questions.filter(q => q.status === 'ANSWERED')}
              onView={handleView}
              onAnswer={handleAnswer}
              onClose={handleClose}
              isTherapist={isTherapist}
              statusMap={statusMap}
            />
          </TabPane>
        </Tabs>
      </Card>

      <Modal
        title="💬 提问 - 获得康复师专业解答"
        open={askModal}
        onCancel={() => setAskModal(false)}
        footer={null}
        width={640}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div style={{ marginBottom: 16, padding: 12, background: '#f0f5ff', borderRadius: 8 }}>
            <strong>💡 提示：</strong>详细描述您的问题，包括症状、训练情况、具体疑问等，有助于康复师给出更精准的建议。
          </div>
          <Form.Item name="title" label="问题标题" rules={[{ required: true, message: '请输入问题标题' }]}>
            <Input placeholder="简要概括您的问题，如：训练后膝盖酸痛正常吗？" size="large" />
          </Form.Item>
          <Form.Item name="content" label="问题详情" rules={[{ required: true, message: '请详细描述问题' }]}>
            <TextArea rows={6} placeholder="请详细描述您的问题，包括：1. 症状表现 2. 发生时间 3. 训练情况 4. 具体疑问..." />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
            <Button onClick={() => setAskModal(false)} style={{ marginRight: 8 }}>取消</Button>
            <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={loading}>
              提交问题
            </Button>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="问题详情"
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        width={720}
        footer={[
          selected?.status === 'OPEN' && !isTherapist && (
            <Button key="close" danger onClick={() => handleClose(selected.id)}>
              关闭问题
            </Button>
          ),
          selected?.status === 'OPEN' && isTherapist && (
            <Button key="answer" type="primary" onClick={() => { setDetailModal(false); handleAnswer(selected); }}>
              回复问题
            </Button>
          ),
          <Button key="close" onClick={() => setDetailModal(false)}>关闭</Button>,
        ]}
      >
        {selected && (
          <div>
            <Card style={{ marginBottom: 16, background: '#fafafa', border: '1px solid #f0f0f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Avatar style={{ marginRight: 8, backgroundColor: '#1677ff' }} icon={<UserOutlined />} />
                  <strong>{selected.user?.name}</strong>
                  <Tag color={statusMap[selected.status].color} style={{ marginLeft: 8 }}>
                    {statusMap[selected.status].icon} {statusMap[selected.status].text}
                  </Tag>
                </div>
                <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                  {dayjs(selected.createdAt).format('YYYY-MM-DD HH:mm')}
                </div>
              </div>
              <h3 style={{ margin: '16px 0 8px' }}>{selected.title}</h3>
              <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, color: '#262626' }}>{selected.content}</div>
            </Card>

            <Divider orientation="left">
              <CommentOutlined /> 康复师回复 ({selected.answers?.length || 0})
            </Divider>

            {selected.answers?.length > 0 ? (
              selected.answers.map((a: any, idx: number) => (
                <div key={idx} style={{ padding: 16, background: '#e6f7ff', borderRadius: 12, marginBottom: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div>
                      <Avatar style={{ marginRight: 8, backgroundColor: '#52c41a' }} icon={<UserOutlined />} />
                      <strong>{a.therapist?.name}</strong>
                      <Tag color="blue" style={{ marginLeft: 8 }}>{a.therapist?.title}</Tag>
                    </div>
                    <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                      {dayjs(a.createdAt).format('YYYY-MM-DD HH:mm')}
                    </div>
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8, paddingLeft: 40 }}>
                    {a.content}
                  </div>
                </div>
              ))
            ) : (
              <div style={{ padding: 40, textAlign: 'center', color: '#8c8c8c', background: '#fafafa', borderRadius: 12 }}>
                <ClockCircleOutlined style={{ fontSize: 40 }} />
                <div style={{ marginTop: 12 }}>康复师正在为您整理专业回复，请耐心等待...</div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        title="💬 回复用户问题"
        open={answerModal}
        onCancel={() => setAnswerModal(false)}
        footer={null}
        width={640}
      >
        {selected && (
          <div>
            <Card size="small" style={{ marginBottom: 16 }}>
              <div style={{ color: '#8c8c8c', fontSize: 13 }}>用户问题</div>
              <div style={{ fontWeight: 600, marginTop: 4 }}>{selected.title}</div>
              <div style={{ fontSize: 13, color: '#595959', marginTop: 8 }}>{selected.content}</div>
            </Card>
            <Form form={answerForm} layout="vertical" onFinish={handleAnswerSubmit}>
              <Form.Item name="content" label="专业回复" rules={[{ required: true, message: '请输入回复内容' }]}>
                <TextArea rows={8} placeholder="请根据您的专业知识，给予用户详细的解答和建议..." />
              </Form.Item>
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button onClick={() => setAnswerModal(false)} style={{ marginRight: 8 }}>取消</Button>
                <Button type="primary" htmlType="submit" icon={<SendOutlined />} loading={loading}>
                  发送回复
                </Button>
              </Form.Item>
            </Form>
          </div>
        )}
      </Modal>
    </div>
  );
};

const QuestionList: React.FC<{
  list: any[];
  onView: (id: string) => void;
  onAnswer: (q: any) => void;
  onClose: (id: string) => void;
  isTherapist: boolean;
  statusMap: Record<string, any>;
}> = ({ list, onView, onAnswer, isTherapist, statusMap }) => {
  if (list.length === 0) {
    return <Empty description="暂无问题记录" />;
  }
  return (
    <List
      itemLayout="vertical"
      dataSource={list}
      renderItem={(item) => {
        const st = statusMap[item.status];
        return (
          <List.Item
            key={item.id}
            style={{ marginBottom: 12, background: '#fafafa', borderRadius: 12, padding: 20 }}
            actions={[
              <Button type="link" icon={<MessageOutlined />} onClick={() => onView(item.id)}>
                查看详情 ({item.answers?.length || 0})
              </Button>,
              isTherapist && item.status === 'OPEN' && (
                <Button type="link" icon={<CommentOutlined />} onClick={() => onAnswer(item)}>
                  回复
                </Button>
              ),
            ]}
          >
            <List.Item.Meta
              avatar={<Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} />}
              title={
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: 15 }}>{item.title}</strong>
                    <Tag color={st.color} style={{ marginLeft: 12 }}>
                      {st.icon} {st.text}
                    </Tag>
                  </div>
                  <div style={{ fontSize: 12, color: '#8c8c8c' }}>
                    {dayjs(item.createdAt).format('YYYY-MM-DD HH:mm')}
                  </div>
                </div>
              }
              description={
                <div>
                  <div style={{ color: '#595959', marginBottom: 8 }}>
                    <Avatar size={18} style={{ marginRight: 6 }} icon={<UserOutlined />} />
                    提问者：{item.user?.name}
                  </div>
                  <div style={{ color: '#8c8c8c', lineHeight: 1.6 }}>
                    {item.content?.length > 150 ? item.content.substring(0, 150) + '...' : item.content}
                  </div>
                </div>
              }
            />
          </List.Item>
        );
      }}
    />
  );
};

export default QaCenter;
