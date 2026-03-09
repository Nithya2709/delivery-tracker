import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Sidebar from './components/common/Sidebar';
import BottomNav from './components/common/BottomNav';
import HomePage from './pages/HomePage';
import ShipmentsPage from './pages/ShipmentsPage';
import TrackingPage from './pages/TrackingPage';
import NewShipmentPage from './pages/NewShipmentPage';
import ProfilePage from './pages/ProfilePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

import './styles/index.css';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const hideNavPaths = ['/login', '/register'];

const AppShell = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const hide = hideNavPaths.includes(location.pathname);

  return (
    <div className="app-shell">
      {user && !hide && <Sidebar />}
      <div className="main-content">
        {children}
        {user && !hide && <BottomNav />}
      </div>
    </div>
  );
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <AppShell>
      <Routes>
        <Route path="/login"    element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />

        <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/shipments" element={<ProtectedRoute><ShipmentsPage /></ProtectedRoute>} />
        <Route path="/tracking" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
        <Route path="/tracking/:bookingId" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
        <Route path="/new-shipment" element={<ProtectedRoute><NewShipmentPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
};

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Toaster
        position="top-center"
        toastOptions={{ style: { fontFamily: 'DM Sans, sans-serif', fontSize: 14, borderRadius: 12 } }}
      />
      <AppRoutes />
    </AuthProvider>
  </BrowserRouter>
);

export default App;