import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, Badge, Tag } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  CalendarOutlined,
  VideoCameraOutlined,
  QuestionCircleOutlined,
  TeamOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { notificationApi } from '../services';
import Dashboard from '../pages/therapist/Dashboard';
import PlanReview from '../pages/therapist/PlanReview';
import CheckInReview from '../pages/therapist/CheckInReview';
import Schedule from '../pages/therapist/Schedule';
import VideoSession from '../pages/therapist/VideoSession';
import QaTherapist from '../pages/therapist/QaTherapist';
import Patients from '../pages/therapist/Patients';
import Profile from '../pages/Profile';

const { Header, Sider, Content } = Layout;

const TherapistLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const [collapsed, setCollapsed] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchUnread();
  }, []);

  const fetchUnread = async () => {
    try {
      const res: any = await notificationApi.getList();
      setUnreadCount(res.unreadCount || 0);
    } catch (e) {}
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    { key: '/therapist/dashboard', icon: <DashboardOutlined />, label: '工作台' },
    { key: '/therapist/plans', icon: <FileTextOutlined />, label: '计划审核' },
    { key: '/therapist/checkins', icon: <CheckCircleOutlined />, label: '打卡审核' },
    { key: '/therapist/schedule', icon: <CalendarOutlined />, label: '排班管理' },
    { key: '/therapist/video', icon: <VideoCameraOutlined />, label: '视频指导' },
    { key: '/therapist/qa', icon: <QuestionCircleOutlined />, label: '在线答疑' },
    { key: '/therapist/patients', icon: <TeamOutlined />, label: '患者列表' },
    { key: '/therapist/profile', icon: <SettingOutlined />, label: '个人资料' },
  ];

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: <Link to="/therapist/profile">个人资料</Link> },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
    ],
  };

  const getLevelInfo = (level: string) => {
    const map: Record<string, { text: string; color: string }> = {
      JUNIOR: { text: '初级', color: 'blue' },
      SENIOR: { text: '资深', color: 'purple' },
      EXPERT: { text: '专家', color: 'gold' },
    };
    return map[level || 'JUNIOR'];
  };

  const levelInfo = getLevelInfo(user?.level || 'JUNIOR');

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} width={240} theme="light">
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', borderBottom: '1px solid #f0f0f0' }}>
          <span style={{ fontSize: 24 }}>🏥</span>
          {!collapsed && <span style={{ marginLeft: 8, fontWeight: 600, fontSize: 16, color: '#52c41a' }}>康复师工作台</span>}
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
              {menuItems.find(m => m.key === location.pathname)?.label || '工作台'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Tag color={levelInfo.color} style={{ fontSize: 13, padding: '2px 10px' }}>
              {levelInfo.text}康复师
            </Tag>
            <Badge count={unreadCount} size="small">
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
                <Avatar style={{ backgroundColor: '#52c41a' }} icon={<UserOutlined />} src={user?.avatar} />
                {!collapsed && <span style={{ marginLeft: 8 }}>{user?.name}</span>}
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 24 }}>
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="plans" element={<PlanReview />} />
            <Route path="checkins" element={<CheckInReview />} />
            <Route path="schedule" element={<Schedule />} />
            <Route path="video" element={<VideoSession />} />
            <Route path="qa" element={<QaTherapist />} />
            <Route path="patients" element={<Patients />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

export default TherapistLayout;
