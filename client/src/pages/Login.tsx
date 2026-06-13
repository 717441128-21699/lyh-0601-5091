import React, { useState } from 'react';
import { Form, Input, Button, Tabs, message, Card, Typography } from 'antd';
import { UserOutlined, LockOutlined, PhoneOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services';
import { useAuthStore } from '../store/auth';

const { Title, Text } = Typography;

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [registerLoading, setRegisterLoading] = useState(false);

  const handleLogin = async (values: any) => {
    setLoading(true);
    try {
      const res: any = await authApi.login(values);
      setAuth(res.token, res.user);
      message.success('登录成功');
      if (res.user.role === 'ADMIN') navigate('/admin/dashboard');
      else if (res.user.role === 'THERAPIST') navigate('/therapist/dashboard');
      else navigate('/user/dashboard');
    } catch (e) {
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: any) => {
    setRegisterLoading(true);
    try {
      const res: any = await authApi.register(values);
      setAuth(res.token, res.user);
      message.success('注册成功');
      navigate('/user/dashboard');
    } catch (e) {
    } finally {
      setRegisterLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <div className="login-card">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏥</div>
          <Title level={2} style={{ margin: 0, color: '#1677ff' }}>康复助手</Title>
          <Text type="secondary">专业运动康复与物理治疗管理平台</Text>
        </div>

        <Tabs
          defaultActiveKey="login"
          centered
          items={[
            {
              key: 'login',
              label: '登录',
              children: (
                <Form
                  name="login"
                  onFinish={handleLogin}
                  autoComplete="off"
                  layout="vertical"
                  size="large"
                >
                  <Form.Item
                    name="phone"
                    rules={[{ required: true, message: '请输入手机号' }, { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' }]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="手机号" />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="密码" />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 8 }}>
                    <Button type="primary" htmlType="submit" block loading={loading}>
                      登录
                    </Button>
                  </Form.Item>

                  <Card size="small" style={{ background: '#f5f7fa', border: 'none', marginTop: 16 }}>
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      <strong>测试账号：</strong><br />
                      用户: 13800000001 / 123456<br />
                      康复师: 13900000001 / 123456<br />
                      管理员: 13800000000 / 123456
                    </Text>
                  </Card>
                </Form>
              ),
            },
            {
              key: 'register',
              label: '注册',
              children: (
                <Form
                  name="register"
                  onFinish={handleRegister}
                  autoComplete="off"
                  layout="vertical"
                  size="large"
                >
                  <Form.Item
                    name="name"
                    rules={[{ required: true, message: '请输入姓名' }]}
                  >
                    <Input prefix={<UserOutlined />} placeholder="姓名" />
                  </Form.Item>

                  <Form.Item
                    name="phone"
                    rules={[{ required: true, message: '请输入手机号' }, { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确' }]}
                  >
                    <Input prefix={<PhoneOutlined />} placeholder="手机号" />
                  </Form.Item>

                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6位' }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="密码（至少6位）" />
                  </Form.Item>

                  <Form.Item
                    name="role"
                    initialValue="USER"
                    hidden
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button type="primary" htmlType="submit" block loading={registerLoading}>
                      注册账号
                    </Button>
                  </Form.Item>
                </Form>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};

export default LoginPage;
