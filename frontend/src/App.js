import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/ClientDashboard';
import PersonnelDashboard from './pages/PersonnelDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PersonnelSearch from './pages/PersonnelSearch';
import OrderDetail from './pages/OrderDetail';
import Profile from './pages/Profile';

const PrivateRoute = ({ component: Component, requiredRole }) => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" />;
  }

  return <Layout><Component /></Layout>;
};

function App() {
  const { isAuthenticated, user } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} />
      <Route path="/register" element={!isAuthenticated ? <Register /> : <Navigate to="/dashboard" />} />

      {/* Protected Routes */}
      <Route path="/dashboard" element={<PrivateRoute component={() => {
        if (user?.role === 'admin') return <AdminDashboard />;
        if (user?.role === 'personnel') return <PersonnelDashboard />;
        return <ClientDashboard />;
      }} />} />

      <Route path="/personnel" element={<PrivateRoute component={PersonnelSearch} requiredRole="client" />} />
      <Route path="/orders/:id" element={<PrivateRoute component={OrderDetail} />} />
      <Route path="/profile" element={<PrivateRoute component={Profile} />} />

      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
    </Routes>
  );
}

export default App;
