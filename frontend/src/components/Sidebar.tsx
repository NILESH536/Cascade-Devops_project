'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  GitBranch,
  Shield,
  FlaskConical,
  BarChart3,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Bell,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useUIStore, useAuthStore } from '../lib/store';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';

const menuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', href: '/' },
  { icon: GitBranch, label: 'Service Map', href: '/graph' },
  { icon: Shield, label: 'Policies', href: '/policies', badge: '3' },
  { icon: FlaskConical, label: 'Experiments', href: '/experiments', badge: '4' },
  { icon: BarChart3, label: 'Analytics', href: '/analytics' },
];

const generalItems = [
  { icon: Settings, label: 'Settings', href: '/settings' },
  { icon: HelpCircle, label: 'Help', href: '/help' },
  { icon: LogOut, label: 'Logout', href: '/logout', destructive: true },
];

interface SidebarProps {
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
  const { sidebarCollapsed, toggleSidebarCollapse, sidebarOpen, setSidebarOpen } = useUIStore();
  const { user, clearAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  return (
    <>
      <motion.button
        className={cn(
          'fixed top-4 left-4 z-50 lg:hidden glass-card p-2 rounded-xl',
          'hover:bg-accent transition-colors'
        )}
        onClick={onClose}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Close sidebar"
      >
        <X className="w-5 h-5 text-muted-foreground" />
      </motion.button>

      <motion.aside
        className={cn(
          'fixed lg:static inset-y-0 left-0 z-40 flex flex-col glass border-r border-sidebar-border',
          'transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'w-16' : 'w-64',
          'lg:w-64 lg:translate-x-0'
        )}
        initial={sidebarCollapsed ? { width: 64 } : { width: 256 }}
        animate={{ width: sidebarCollapsed ? 64 : 256 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-sidebar-border">
          <AnimatePresence mode="wait">
            {!sidebarCollapsed && (
              <motion.div
                key="logo-expanded"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
                  <GitBranch className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-foreground">CascadeGuard</h1>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider">DevOps Platform</p>
                </div>
              </motion.div>
            )}
            {sidebarCollapsed && (
              <motion.div
                key="logo-collapsed"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex justify-center"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-glow">
                  <GitBranch className="w-5 h-5 text-primary-foreground" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.button
            onClick={toggleSidebarCollapse}
            className="p-2 rounded-xl hover:bg-accent transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-5 h-5 text-muted-foreground" />
            ) : (
              <ChevronLeft className="w-5 h-5 text-muted-foreground" />
            )}
          </motion.button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!sidebarCollapsed && (
              <motion.div
                key="menu-expanded"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div>
                  <p className="text-[10px] font-medium text-muted-foreground mb-2 uppercase tracking-wider">Menu</p>
                  <div className="space-y-1">
                    {menuItems.map((item) => {
                      const isActive = location.pathname === item.href;
                      return (
                        <motion.button
                          key={item.label}
                          onClick={() => navigate(item.href)}
                          className={cn(
                            'w-full sidebar-link',
                            isActive && 'sidebar-link-active'
                          )}
                          whileHover={{ x: 4 }}
                          whileTap={{ scale: 0.98 }}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          transition={{ duration: 0.2 }}
                        >
                          <item.icon className={cn('w-5 h-5 flex-shrink-0', isActive && 'text-primary')} />
                          <span className="truncate">{item.label}</span>
                          {item.badge && (
                            <span className="ml-auto px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-semibold rounded-full">
                              {item.badge}
                            </span>
                          )}
                        </motion.button>
                      )
                    })}
                  </div>
                </div>
              </motion.div>
            )}
            {sidebarCollapsed && (
              <motion.div
                key="menu-collapsed"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <div className="space-y-1">
                  {menuItems.map((item) => (
                    <motion.button
                      key={item.label}
                      onClick={() => navigate(item.href)}
                      className={cn(
                        'w-full h-10 flex items-center justify-center rounded-xl',
                        'hover:bg-accent transition-colors',
                        location.pathname === item.href && 'bg-primary text-primary-foreground'
                      )}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      title={item.label}
                    >
                      <item.icon className="w-5 h-5" />
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </nav>

        <div className="p-3 border-t border-sidebar-border">
          <AnimatePresence mode="wait">
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-center gap-3 px-2 py-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                    <User className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{user?.name || 'User'}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{user?.email}</p>
                  </div>
                </div>
                <div className="space-y-1 mt-2">
                  <Button variant="ghost" className="sidebar-link w-full justify-start" onClick={() => navigate('/settings')}>
                    <Settings className="w-5 h-5" />
                    <span>Settings</span>
                  </Button>
                  <Button variant="ghost" className="sidebar-link w-full justify-start" onClick={() => navigate('/help')}>
                    <HelpCircle className="w-5 h-5" />
                    <span>Help</span>
                  </Button>
                  <Button variant="ghost" className="sidebar-link w-full justify-start text-destructive hover:bg-destructive/10 hover:border-destructive/20" onClick={() => { clearAuth(); navigate('/login'); }}>
                    <LogOut className="w-5 h-5" />
                    <span>Sign Out</span>
                  </Button>
                </div>
              </motion.div>
            )}
            {sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
              >
                <div className="flex flex-col gap-1">
                  <Button variant="ghost" className="h-10 flex items-center justify-center rounded-xl hover:bg-accent transition-colors" title="Settings" onClick={() => navigate('/settings')}>
                    <Settings className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" className="h-10 flex items-center justify-center rounded-xl hover:bg-accent transition-colors" title="Help" onClick={() => navigate('/help')}>
                    <HelpCircle className="w-5 h-5" />
                  </Button>
                  <Button variant="ghost" className="h-10 flex items-center justify-center rounded-xl hover:bg-destructive/10 text-destructive transition-colors" title="Sign Out" onClick={() => { clearAuth(); navigate('/login'); }}>
                    <LogOut className="w-5 h-5" />
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.aside>

      {sidebarOpen && !sidebarCollapsed && (
        <motion.div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </>
  );
};

export default Sidebar;