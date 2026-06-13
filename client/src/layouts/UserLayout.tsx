import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Badge, Dropdown, Button, Drawer, List, Tag, Tooltip, Empty } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  CalendarOutlined,
  CameraOutlined,
  BarChartOutlined,
  CrownOutlined,
  VideoCameraOutlined,
  QuestionCircleOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { notificationApi, userApi } from '../services';
import Dashboard from '../pages/user/Dashboard';
import MedicalHistory from '../pages/user/MedicalHistory';
import RehabPlan from '../pages/user/RehabPlan';
import TodayTask from '../pages/user/TodayTask';
import CheckInHistory from '../pages/user/CheckInHistory';
import Assessment from '../pages/user/Assessment';
import MemberCenter from '../pages/user/MemberCenter';
import Appointment from '../pages/user/Appointment';
import QaCenter from '../pages/user/QaCenter';
import Profile from '../pages/Profile';
import dayjs from 'dayjs';

const { Header, Sider, Content } = Layout;

const UserLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res: any = await notificationApi.getList();
      setNotifications(res.items || []);
      setUnreadCount(res.unreadCount || 0);
    } catch (e) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleReadAll = async () => {
    try {
      await notificationApi.readAll();
      setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (e) {}
  };

  const menuItems = [
    { key: '/user/dashboard', icon: <DashboardOutlined />, label: '首页概览' },
    { key: '/user/medical', icon: <FileTextOutlined />, label: '伤病史档案' },
    { key: '/user/plan', icon: <CalendarOutlined />, label: '康复计划' },
    { key: '/user/today', icon: <CameraOutlined />, label: '今日训练打卡' },
    { key: '/user/checkin', icon: <BarChartOutlined />, label: '打卡历史' },
    { key: '/user/assessment', icon: <BarChartOutlined />, label: '阶段评估' },
    { key: '/user/appointment', icon: <VideoCameraOutlined />, label: '视频指导预约' },
    { key: '/user/qa', icon: <QuestionCircleOutlined />, label: '在线答疑' },
    { key: '/user/member', icon: <CrownOutlined />, label: '会员中心' },
    { key: '/user/profile', icon: <SettingOutlined />, label: '个人资料' },
  ];

  const notifIcon = (type: string) => {
    const icons: Record<string, string> = { PLAN: '📋', CHECKIN: '✅', ASSESSMENT: '📊', APPOINTMENT: '📹', MEMBER: '👑', QUESTION: '💬', REMINDER: '⏰' };
    return icons[type] || '🔔';
  };

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: <Link to="/user/profile">个人资料</Link> },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
    ],
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} width={240} theme="light">
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', borderBottom: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 24 }}>🏥</span>
          {!collapsed && <span style={{ marginLeft: 8, fontWeight: 600, fontSize: 16, color: '#1677ff' }}>康复助手</span>}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key as string)}
          style={{ borderRight: 0, paddingTop: 16 }}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Button type="text" icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={() => setCollapsed(!collapsed)} />
            <span style={{ marginLeft: 16, fontSize: 16, fontWeight: 500 }}>
              {menuItems.find(m => m.key === location.pathname)?.label || '首页'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Badge count={unreadCount} size="small">
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} onClick={() => setNotifOpen(true)} />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
                <Avatar style={{ backgroundColor: '#1677ff' }} icon={<UserOutlined />} src={user?.avatar} />
                {!collapsed && <span style={{ marginLeft: 8 }}>{user?.name}</span>}
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 24 }}>
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="medical" element={<MedicalHistory />} />
            <Route path="plan" element={<RehabPlan />} />
            <Route path="today" element={<TodayTask />} />
            <Route path="checkin" element={<CheckInHistory />} />
            <Route path="assessment" element={<Assessment />} />
            <Route path="appointment" element={<Appointment />} />
            <Route path="qa" element={<QaCenter />} />
            <Route path="member" element={<MemberCenter />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Content>
      </Layout>

      <Drawer
        title="通知中心"
        placement="right"
        onClose={() => setNotifOpen(false)}
        open={notifOpen}
        width={400}
        extra={unreadCount > 0 && <Button type="link" onClick={handleReadAll}>全部已读</Button>}
      >
        {notifications.length === 0 ? (
          <Empty description="暂无通知" />
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={notifications}
            renderItem={(item) => (
              <List.Item style={{ padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
                <List.Item.Meta
                  avatar={<div style={{ fontSize: 24 }}>{notifIcon(item.type)}</div>}
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: item.isRead ? 400 : 600 }}>{item.title}</span>
                      {!item.isRead && <Tag color="blue">未读</Tag>}
                    </div>
                  }
                  description={
                    <div>
                      <div>{item.content}</div>
                      <div style={{ fontSize: 12, color: '#999', marginTop: 4 }}>{dayjs(item.createdAt).format('MM-DD HH:mm')}</div>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </Drawer>
    </Layout>
  );
};

export default UserLayout;
