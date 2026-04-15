import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import QueueManager from './pages/QueueManager';
import TenantsPage from './pages/tenants/TenantsPage';
import BranchesPage from './pages/branches/BranchesPage';
import SectorsPage from './pages/sectors/SectorsPage';
import ServicesPage from './pages/services/ServicesPage';
import PriorityPage from './pages/priority/PriorityPage';
import UsersPage from './pages/users/UsersPage';
import KioskConfigPage from './pages/kioskconfig/KioskConfigPage';

function PrivateRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="queue" element={<QueueManager />} />
        <Route path="tenants" element={<PrivateRoute roles={['SUPERADMIN']}><TenantsPage /></PrivateRoute>} />
        <Route path="branches" element={<BranchesPage />} />
        <Route path="sectors" element={<SectorsPage />} />
        <Route path="services" element={<ServicesPage />} />
        <Route path="priority" element={<PrivateRoute roles={['SUPERADMIN','ADMIN']}><PriorityPage /></PrivateRoute>} />
        <Route path="users" element={<PrivateRoute roles={['SUPERADMIN','ADMIN']}><UsersPage /></PrivateRoute>} />
        <Route path="kiosk-config" element={<PrivateRoute roles={['SUPERADMIN','ADMIN']}><KioskConfigPage /></PrivateRoute>} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
