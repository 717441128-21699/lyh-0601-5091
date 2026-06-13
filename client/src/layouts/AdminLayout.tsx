import React, { useState, useEffect } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button, Badge, Tag } from 'antd';
import {
  DashboardOutlined,
  FileTextOutlined,
  CalendarOutlined,
  TeamOutlined,
  CrownOutlined,
  BellOutlined,
  UserOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  BarChartOutlined,
  ScheduleOutlined,
} from '@ant-design/icons';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { notificationApi } from '../services';
import Dashboard from '../pages/admin/Dashboard';
import TherapistSchedule from '../pages/admin/TherapistSchedule';
import UserProgress from '../pages/admin/UserProgress';
import MemberStats from '../pages/admin/MemberStats';
import Profile from '../pages/Profile';

const { Header, Sider, Content } = Layout;

const AdminLayout: React.FC = () => {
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
    { key: '/admin/dashboard', icon: <DashboardOutlined />, label: '管理看板' },
    { key: '/admin/schedule', icon: <ScheduleOutlined />, label: '康复师排班' },
    { key: '/admin/progress', icon: <BarChartOutlined />, label: '用户进度分布' },
    { key: '/admin/member', icon: <CrownOutlined />, label: '会员数据统计' },
    { key: '/admin/profile', icon: <UserOutlined />, label: '个人资料' },
  ];

  const userMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: <Link to="/admin/profile">个人资料</Link> },
      { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', onClick: handleLogout },
    ],
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider trigger={null} collapsible collapsed={collapsed} width={240} theme="dark">
        <div style={{
          height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '0 16px', borderBottom: '1px solid #1f1f1f',
          color: 'white',
        }}>
          <span style={{ fontSize: 24 }}>⚙️</span>
          {!collapsed && <span style={{ marginLeft: 8, fontWeight: 600, fontSize: 16 }}>管理后台</span>}
        </div>
        <Menu
          theme="dark"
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
              {menuItems.find(m => m.key === location.pathname)?.label || '管理看板'}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Tag color="purple" style={{ fontSize: 13, padding: '2px 10px' }}>管理员</Tag>
            <Badge count={unreadCount} size="small">
              <Button type="text" icon={<BellOutlined style={{ fontSize: 18 }} />} />
            </Badge>
            <Dropdown menu={userMenu} placement="bottomRight">
              <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '4px 8px', borderRadius: 8 }}>
                <Avatar style={{ backgroundColor: '#722ed1' }} icon={<UserOutlined />} src={user?.avatar} />
                {!collapsed && <span style={{ marginLeft: 8 }}>{user?.name}</span>}
              </div>
            </Dropdown>
          </div>
        </Header>
        <Content style={{ margin: 24 }}>
          <Routes>
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="schedule" element={<TherapistSchedule />} />
            <Route path="progress" element={<UserProgress />} />
            <Route path="member" element={<MemberStats />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </Content>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
