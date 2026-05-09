'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Menu, X, Home, Calendar, CheckSquare, Settings, LogOut, Bell, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/index';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  navItems?: NavItem[];
  user?: {
    name: string;
    email: string;
    image?: string;
  };
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen = true,
  onClose,
  navItems = [],
  user,
  onLogout,
}) => {
  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white border-r border-slate-700',
        'w-64 px-4 py-6 flex flex-col transition-all duration-300',
        'lg:translate-x-0',
        !isOpen && '-translate-x-full'
      )}
      initial={{ x: -256 }}
      animate={{ x: isOpen ? 0 : -256 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <span className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-blue-400 bg-clip-text text-transparent">
            CalendrHub
          </span>
        </Link>
        <button
          onClick={onClose}
          className="p-1 hover:bg-slate-700 rounded-lg lg:hidden transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item, index) => (
          <motion.div key={item.href} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
            <Link
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                'hover:bg-slate-700 text-slate-300 hover:text-white',
                'relative group'
              )}
            >
              {item.icon}
              <span className="text-sm font-medium flex-1">{item.label}</span>
              {item.badge && (
                <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {item.badge}
                </span>
              )}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-indigo-500 rounded-l opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
          </motion.div>
        ))}
      </nav>

      {/* Settings */}
      <div className="space-y-2 pt-4 border-t border-slate-700">
        <Link
          href="/settings"
          className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 hover:bg-slate-700 text-slate-300 hover:text-white"
        >
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">Settings</span>
        </Link>
      </div>

      {/* User */}
      {user && (
        <motion.div
          className="mt-4 pt-4 border-t border-slate-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3 mb-3">
            <Avatar name={user.name} image={user.image} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
          <Button variant="secondary" size="sm" onClick={onLogout} className="w-full justify-start gap-2">
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </Button>
        </motion.div>
      )}
    </motion.aside>
  );
};

interface NavbarProps {
  onMenuClick?: () => void;
  title?: string;
  actions?: React.ReactNode;
}

export const Navbar: React.FC<NavbarProps> = ({ onMenuClick, title, actions }) => {
  return (
    <motion.nav
      className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="max-w-full px-4 lg:px-6 py-4 flex items-center justify-between">
        {/* Left */}
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors lg:hidden"
          >
            <Menu className="w-5 h-5" />
          </button>
          {title && <h1 className="text-lg font-semibold text-slate-900">{title}</h1>}
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          {/* Search - Hidden on mobile */}
          <div className="hidden md:flex items-center gap-2 bg-slate-100 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search tasks..."
              className="bg-transparent text-sm placeholder-slate-500 outline-none w-32"
            />
          </div>

          {/* Actions */}
          {actions}

          {/* Notifications */}
          <button className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors group">
            <Bell className="w-5 h-5 text-slate-600 group-hover:text-slate-900" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* Quick add button */}
          <Button size="sm" className="gap-2 hidden sm:flex">
            <Plus className="w-4 h-4" />
            Add Task
          </Button>

          {/* Mobile quick add */}
          <button className="p-2 hover:bg-indigo-100 rounded-lg transition-colors sm:hidden">
            <Plus className="w-5 h-5 text-indigo-600" />
          </button>
        </div>
      </div>
    </motion.nav>
  );
};

interface LayoutProps {
  children: React.ReactNode;
  sidebarOpen?: boolean;
  onSidebarToggle?: (open: boolean) => void;
  navItems?: NavItem[];
  user?: any;
  onLogout?: () => void;
  navbarTitle?: string;
  navbarActions?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  sidebarOpen = true,
  onSidebarToggle,
  navItems = [],
  user,
  onLogout,
  navbarTitle,
  navbarActions,
}) => {
  const [isOpen, setIsOpen] = useState(sidebarOpen);

  const handleToggle = (open: boolean) => {
    setIsOpen(open);
    onSidebarToggle?.(open);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        isOpen={isOpen}
        onClose={() => handleToggle(false)}
        navItems={navItems}
        user={user}
        onLogout={onLogout}
      />

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden lg:ml-64">
        {/* Navbar */}
        <Navbar
          onMenuClick={() => handleToggle(true)}
          title={navbarTitle}
          actions={navbarActions}
        />

        {/* Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      {/* Mobile overlay */}
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm lg:hidden z-20"
          onClick={() => handleToggle(false)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        />
      )}
    </div>
  );
};
