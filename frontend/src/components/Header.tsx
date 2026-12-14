'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Search,
  Command,
  User,
  LogOut,
  Settings,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useUIStore, useAuthStore } from '../lib/store';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Avatar, AvatarFallback, AvatarImage } from './ui/Avatar';

export const Header: React.FC<{ onMenuClick: () => void }> = ({ onMenuClick }) => {
  const { theme, setTheme, sidebarCollapsed, notifications, removeNotification } = useUIStore();
  const { user, clearAuth } = useAuthStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const notificationsRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <motion.header
      className={cn(
        'sticky top-0 z-30 glass border-b border-border/50',
        'transition-all duration-300',
        sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <div className="h-16 px-4 lg:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 lg:hidden">
          <motion.button
            onClick={onMenuClick}
            className="p-2 rounded-xl glass hover:bg-accent transition-colors"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5 text-muted-foreground" />
          </motion.button>
        </div>

        <div className="relative flex-1 max-w-xl hidden lg:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <motion.input
              type="text"
              placeholder="Search graphs, policies, experiments... (⌘K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={cn(
                'w-full pl-10 pr-4 py-2.5 bg-background/50 border border-border rounded-xl',
                'text-foreground placeholder:text-muted-foreground',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:border-ring/50',
                'transition-all duration-200'
              )}
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: '100%' }}
              transition={{ duration: 0.3, delay: 0.3 }}
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 bg-muted border border-border rounded text-[10px] text-muted-foreground font-mono">
              ⌘K
            </kbd>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl glass hover:bg-accent transition-colors relative"
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5 text-amber-400" />
            ) : (
              <Moon className="w-5 h-5 text-primary" />
            )}
            <AnimatePresence mode="wait">
              {!showNotifications && notifications.length > 0 && (
                <motion.span
                  key="notification-badge"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-[10px] font-bold flex items-center justify-center"
                >
                  {notifications.length > 9 ? '9+' : notifications.length}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <div className="relative" ref={notificationsRef}>
            <motion.button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-xl glass hover:bg-accent transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5 text-muted-foreground" />
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  key="notifications-dropdown"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-80 glass-strong rounded-2xl shadow-glow-lg border border-primary/20 overflow-hidden"
                  role="menu"
                >
                  <div className="px-4 py-3 border-b border-border/50 flex items-center justify-between">
                    <h3 className="font-semibold text-foreground">Notifications</h3>
                    {notifications.length > 0 && (
                      <button
                        onClick={() => notifications.forEach((n) => removeNotification(n.id))}
                        className="text-xs text-primary hover:text-primary/80 font-medium"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-muted-foreground">
                        <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <p>No notifications</p>
                      </div>
                    ) : (
                      <AnimatePresence>
                        {notifications.map((notification) => (
                          <motion.div
                            key={notification.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="px-4 py-3 border-b border-border/30 hover:bg-accent/50 flex items-start gap-3"
                          >
                            <div className={cn(
                              'w-2 h-2 rounded-full mt-1.5 flex-shrink-0',
                              notification.type === 'success' && 'bg-primary',
                              notification.type === 'error' && 'bg-destructive',
                              notification.type === 'warning' && 'bg-amber-400',
                              notification.type === 'info' && 'bg-primary',
                            )} />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-foreground">{notification.message}</p>
                              <p className="text-[10px] text-muted-foreground mt-0.5">Just now</p>
                            </div>
                            <button
                              onClick={() => removeNotification(notification.id)}
                              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                            >
                              <ChevronDown className="w-4 h-4 rotate-90" />
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative" ref={userMenuRef}>
            <motion.button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-xl glass hover:bg-accent transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              aria-label="User menu"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <User className="w-4 h-4 text-primary-foreground" />
              </div>
              <AnimatePresence mode="wait">
                {!sidebarCollapsed && (
                  <motion.span
                    key="user-name"
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    className="hidden lg:block font-medium text-foreground truncate max-w-[120px]"
                  >
                    {user?.name || 'User'}
                  </motion.span>
                )}
                <ChevronDown className="w-4 h-4 text-muted-foreground lg:hidden" />
              </AnimatePresence>
            </motion.button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  key="user-dropdown"
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 glass-strong rounded-2xl shadow-glow-lg border border-primary/20 overflow-hidden"
                  role="menu"
                >
                  <div className="px-4 py-3 border-b border-border/50">
                    <p className="font-semibold text-foreground">{user?.name || 'User'}</p>
                    <p className="text-sm text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <div className="py-1">
                    <button className="w-full px-4 py-2.5 flex items-center gap-3 text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors">
                      <User className="w-5 h-5" />
                      <span>Profile</span>
                    </button>
                    <button className="w-full px-4 py-2.5 flex items-center gap-3 text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors">
                      <Settings className="w-5 h-5" />
                      <span>Settings</span>
                    </button>
                    <button className="w-full px-4 py-2.5 flex items-center gap-3 text-muted-foreground hover:text-foreground hover:bg-accent/50 transition-colors">
                      <HelpCircle className="w-5 h-5" />
                      <span>Help & Docs</span>
                    </button>
                  </div>
                  <div className="border-t border-border/50 p-1">
                    <button
                      onClick={() => clearAuth()}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-destructive hover:text-destructive/80 hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="w-5 h-5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;