import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Dashboard } from './pages/Dashboard';
import { GraphPage } from './pages/Graph';
import { PoliciesPage } from './pages/Policies';
import { ExperimentsPage } from './pages/Experiments';
import { AnalyticsPage } from './pages/Analytics';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { useAuthStore, useUIStore } from './lib/store';
import { authApi } from './lib/apiClient';
import { cn } from './lib/utils';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token, setAuth } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      if (token && !isAuthenticated) {
        try {
          const user = await authApi.me();
          setAuth(user, token);
        } catch {
          // Token invalid, will redirect to login
        }
      }
    };
    initAuth();
  }, [token, isAuthenticated, setAuth]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const Layout: React.FC = () => {
  const { sidebarOpen, sidebarCollapsed, setSidebarOpen } = useUIStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-background flex">
        <aside className="fixed top-0 left-0 w-64 bg-sidebar border-r border-sidebar-border p-4 h-screen lg:block" />
        <div className="flex-1 flex flex-col min-w-0 lg:ml-64">
          <header className="sticky top-0 z-30 glass border-b border-border/50" />
          <main className="flex-1 overflow-y-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex">
      <Sidebar onClose={() => setSidebarOpen(false)} />

      <div className={cn(
        'flex-1 flex flex-col min-w-0',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}>
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

const PublicLayout: React.FC = () => (
  <div className="min-h-screen">
    <Outlet />
  </div>
);

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/graph" element={<GraphPage />} />
          <Route path="/policies" element={<PoliciesPage />} />
          <Route path="/experiments" element={<ExperimentsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          className: 'glass-strong border-primary/20',
          style: {
            background: 'hsl(var(--background) / 0.95)',
            color: 'hsl(var(--foreground))',
          },
          duration: 4000,
        }}
      />
    </BrowserRouter>
  );
};

export default App;