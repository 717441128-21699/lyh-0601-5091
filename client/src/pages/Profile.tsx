import React, { useState, useEffect } from 'react';
import { Card, Form, Input, InputNumber, Select, Button, Avatar, Upload, message, Row, Col, Divider, Descriptions, Tag } from 'antd';
import { UserOutlined, UploadOutlined, SaveOutlined } from '@ant-design/icons';
import { userApi } from '../services';
import { useAuthStore } from '../store/auth';

const { Option } = Select;

const Profile: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const res: any = await userApi.getProfile();
      setProfile(res);
      form.setFieldsValue(res);
    } catch (e) {}
  };

  const handleSave = async (values: any) => {
    setLoading(true);
    try {
      const res: any = await userApi.updateProfile(values);
      setUser({ ...user!, name: res.name, avatar: res.avatar });
      message.success('个人资料更新成功');
      setProfile(res);
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const getMemberLevelInfo = (level: string) => {
    const info: Record<string, { text: string; color: string; icon: string }> = {
      NORMAL: { text: '普通会员', color: 'default', icon: '👤' },
      SILVER: { text: '银卡会员', color: 'silver', icon: '🥈' },
      GOLD: { text: '金卡会员', color: 'gold', icon: '🥇' },
    };
    return info[level] || info.NORMAL;
  };

  const memberInfo = getMemberLevelInfo(profile?.memberLevel || 'NORMAL');

  return (
    <div>
      <Row gutter={[24, 24]}>
        <Col span={8}>
          <Card style={{ textAlign: 'center' }}>
            <Avatar
              size={120}
              icon={<UserOutlined />}
              src={profile?.avatar}
              style={{ backgroundColor: '#1677ff', marginBottom: 16 }}
            />
            <div>
              <Upload
                name="avatar"
                showUploadList={false}
                beforeUpload={(file) => {
                  const reader = new FileReader();
                  reader.readAsDataURL(file);
                  reader.onload = () => {
                    form.setFieldsValue({ avatar: reader.result });
                    setProfile({ ...profile, avatar: reader.result });
                  };
                  return false;
                }}
              >
                <Button icon={<UploadOutlined />}>更换头像</Button>
              </Upload>
            </div>
            <h2 style={{ marginTop: 20, marginBottom: 0 }}>{profile?.name}</h2>
            <div style={{ color: '#8c8c8c', marginTop: 4 }}>{profile?.phone}</div>
            <Tag color={memberInfo.color} style={{ marginTop: 12, fontSize: 14, padding: '4px 16px' }}>
              {memberInfo.icon} {memberInfo.text}
            </Tag>
          </Card>

          <Card title={<span className="section-title">📊 基础数据</span>} style={{ marginTop: 24 }}>
            <Descriptions column={1} bordered size="small">
              <Descriptions.Item label="累计训练天数">{profile?.memberDays || 0} 天</Descriptions.Item>
              <Descriptions.Item label="连续打卡天数">{profile?.continuousDays || 0} 天</Descriptions.Item>
              <Descriptions.Item label="注册时间">
                {profile?.createdAt ? new Date(profile.createdAt).toLocaleDateString() : '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col span={16}>
          <Card title={<span className="section-title">✏️ 编辑个人资料</span>}>
            <Form form={form} layout="vertical" onFinish={handleSave}>
              <Row gutter={[24, 8]}>
                <Col span={12}>
                  <Form.Item name="name" label="姓名" rules={[{ required: true, message: '请输入姓名' }]}>
                    <Input size="large" />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="gender" label="性别">
                    <Select size="large" placeholder="请选择性别">
                      <Option value="男">男</Option>
                      <Option value="女">女</Option>
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="age" label="年龄">
                    <InputNumber min={0} max={120} style={{ width: '100%' }} size="large" placeholder="岁" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="height" label="身高">
                    <InputNumber min={0} max={300} style={{ width: '100%' }} size="large" placeholder="厘米" />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item name="weight" label="体重">
                    <InputNumber min={0} max={500} step={0.1} style={{ width: '100%' }} size="large" placeholder="公斤" />
                  </Form.Item>
                </Col>
              </Row>
              <Divider />
              <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                <Button type="primary" size="large" htmlType="submit" icon={<SaveOutlined />} loading={loading}>
                  保存修改
                </Button>
              </Form.Item>
            </Form>
          </Card>

          <Card title={<span className="section-title">💡 健康提示</span>} style={{ marginTop: 24 }}>
            <div style={{ padding: 20, background: 'linear-gradient(135deg, #e6f7ff 0%, #f0f5ff 100%)', borderRadius: 12 }}>
              <Row gutter={[16, 16]}>
                <Col span={8}>
                  <div style={{ fontSize: 36, textAlign: 'center' }}>💪</div>
                  <div style={{ textAlign: 'center', fontWeight: 600, marginTop: 4 }}>坚持训练</div>
                  <div style={{ textAlign: 'center', fontSize: 13, color: '#8c8c8c' }}>
                    每天完成康复训练，恢复效果更好
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ fontSize: 36, textAlign: 'center' }}>😴</div>
                  <div style={{ textAlign: 'center', fontWeight: 600, marginTop: 4 }}>充足睡眠</div>
                  <div style={{ textAlign: 'center', fontSize: 13, color: '#8c8c8c' }}>
                    保证8小时睡眠，促进组织修复
                  </div>
                </Col>
                <Col span={8}>
                  <div style={{ fontSize: 36, textAlign: 'center' }}>🥗</div>
                  <div style={{ textAlign: 'center', fontWeight: 600, marginTop: 4 }}>均衡营养</div>
                  <div style={{ textAlign: 'center', fontSize: 13, color: '#8c8c8c' }}>
                    增加蛋白质摄入，助力康复进程
                  </div>
                </Col>
              </Row>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Profile;
