import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth';
import LoginPage from './pages/Login';
import UserLayout from './layouts/UserLayout';
import TherapistLayout from './layouts/TherapistLayout';
import AdminLayout from './layouts/AdminLayout';

const ProtectedRoute: React.FC<{ children: React.ReactNode; roles?: string[] }> = ({ children, roles }) => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const RoleRedirect: React.FC = () => {
  const { user } = useAuthStore();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'THERAPIST') return <Navigate to="/therapist/dashboard" replace />;
  return <Navigate to="/user/dashboard" replace />;
};

const App: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<RoleRedirect />} />
      
      <Route
        path="/user/*"
        element={
          <ProtectedRoute roles={['USER']}>
            <UserLayout />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/therapist/*"
        element={
          <ProtectedRoute roles={['THERAPIST', 'ADMIN']}>
            <TherapistLayout />
          </ProtectedRoute>
        }
      />
      
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute roles={['ADMIN']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      />
      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
