import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Search from './pages/Search';
import { THEME_COLOR, THEME_COLOR_DARK, APP_NAME } from './config';

function ThemeInjector() {
  useEffect(() => {
    document.documentElement.style.setProperty('--color-primary', THEME_COLOR);
    document.documentElement.style.setProperty('--color-primary-dark', THEME_COLOR_DARK);
    document.title = APP_NAME;
  }, []);
  return null;
}

function PrivateLayout({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="empty-state">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="app-shell">
      <Sidebar />
      {children}
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <div className="empty-state">Loading…</div>;

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/" element={<PrivateLayout><Home /></PrivateLayout>} />
      <Route path="/search" element={<PrivateLayout><Search /></PrivateLayout>} />
      <Route path="/profile/:username" element={<PrivateLayout><Profile /></PrivateLayout>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ThemeInjector />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
