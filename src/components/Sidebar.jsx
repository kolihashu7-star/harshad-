import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Search,
  Settings,
  FileText,
  MessageSquare,
  Shield,
  Cloud,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';

const Sidebar = () => {
  const { sidebarOpen, setSidebarOpen, userRole } = useApp();
  const location = useLocation();

  // Filter menu items based on role (hide Admin Panel for staff)
  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard', color: 'accent' },
    { path: '/customers', icon: Users, label: 'Customers', color: 'success' },
    { path: '/audit', icon: Search, label: 'Smart Audit', color: 'warning' },
    ...(userRole === 'admin' ? [{ path: '/admin', icon: Shield, label: 'Admin Panel', color: 'purple' }] : []),
    { path: '/reports', icon: FileText, label: 'Reports', color: 'blue' },
    { path: '/whatsapp', icon: MessageSquare, label: 'WhatsApp CRM', color: 'green' },
    { path: '/settings', icon: Settings, label: 'Settings', color: 'gray' },
  ];

  const getColorClasses = (color, isActive) => {
    const colors = {
      accent: isActive ? 'from-accent/30 to-accent/5 border-accent text-accent' : 'hover:text-accent',
      success: isActive ? 'from-success/30 to-success/5 border-success text-success' : 'hover:text-success',
      warning: isActive ? 'from-warning/30 to-warning/5 border-warning text-warning' : 'hover:text-warning',
      purple: isActive ? 'from-purple-500/30 to-purple-500/5 border-purple-500 text-purple-400' : 'hover:text-purple-400',
      blue: isActive ? 'from-blue-500/30 to-blue-500/5 border-blue-500 text-blue-400' : 'hover:text-blue-400',
      green: isActive ? 'from-green-500/30 to-green-500/5 border-green-500 text-green-400' : 'hover:text-green-400',
      gray: isActive ? 'from-gray-500/30 to-gray-500/5 border-gray-500 text-gray-400' : 'hover:text-gray-400',
    };
    return colors[color] || colors.accent;
  };

  const getIconColor = (color) => {
    const colors = {
      accent: 'text-accent',
      success: 'text-success',
      warning: 'text-warning',
      purple: 'text-purple-400',
      blue: 'text-blue-400',
      green: 'text-green-400',
      gray: 'text-gray-400',
    };
    return colors[color] || colors.accent;
  };

  return (
    <aside
      className={`fixed left-0 top-0 h-full glass-dark border-r border-white/5 transition-all duration-300 z-50 group ${
        sidebarOpen ? 'w-[260px]' : 'w-[80px]'
      }`}
    >
      {/* Logo Section */}
      <div className="h-20 flex items-center justify-between px-4 border-b border-white/5">
        {sidebarOpen && (
          <div className="flex items-center gap-3 animate-fadeIn">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-success flex items-center justify-center shadow-lg shadow-accent/30 relative">
              <span className="text-white font-bold text-xl">CD</span>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-success rounded-full animate-pulse"></div>
            </div>
            <div>
              <h1 className="font-heading font-bold text-white text-lg tracking-tight">Chamunda</h1>
              <p className="text-[10px] text-text-secondary flex items-center gap-1">
                <Zap size={10} className="text-warning" /> Smart PF Audit
              </p>
            </div>
          </div>
        )}
        {!sidebarOpen && (
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-accent to-success flex items-center justify-center shadow-lg shadow-accent/30 mx-auto">
            <span className="text-white font-bold text-xl">CD</span>
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`w-8 h-8 rounded-lg bg-secondary/50 flex items-center justify-center hover:bg-accent transition-all duration-300 ${
            sidebarOpen ? '' : 'absolute top-6 left-1/2 -translate-x-1/2'
          }`}
        >
          {sidebarOpen ? (
            <ChevronLeft size={18} className="text-white" />
          ) : (
            <ChevronRight size={18} className="text-white" />
          )}
        </button>
      </div>

      {/* Navigation Menu */}
      <nav className="p-3 space-y-2 mt-2">
        {menuItems.map((item, index) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `sidebar-item flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 group/item relative overflow-hidden ${
                isActive
                  ? `active bg-gradient-to-r ${getColorClasses(item.color, true)} border-l-[3px]`
                  : `text-text-secondary ${getColorClasses(item.color, false)}`
              }`
            }
            style={{ animationDelay: `${index * 0.05}s` }}
          >
            {({ isActive }) => (
              <>
                {/* Background hover effect */}
                <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300" />
                
                <item.icon size={20} className={`relative z-10 transition-transform duration-300 group-hover/item:scale-110 ${isActive ? getIconColor(item.color) : ''}`} />
                {sidebarOpen && (
                  <span className="font-medium text-sm relative z-10">{item.label}</span>
                )}
                {/* Active indicator dot */}
                {isActive && sidebarOpen && (
                  <span className={`absolute right-4 w-2 h-2 rounded-full ${item.color === 'accent' ? 'bg-accent' : item.color === 'success' ? 'bg-success' : item.color === 'warning' ? 'bg-warning' : 'bg-white'} animate-pulse`}></span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Connection Status */}
      <div className="absolute bottom-6 left-0 right-0 px-4">
        <div className="glass rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-3 h-3 rounded-full bg-success animate-pulse"></div>
              <div className="absolute inset-0 w-3 h-3 rounded-full bg-success animate-ping opacity-50"></div>
            </div>
            {sidebarOpen && (
              <span className="text-xs text-white font-medium">System Online</span>
            )}
          </div>
          {sidebarOpen && (
            <div className="flex items-center gap-2 pt-2 border-t border-white/5">
              <Cloud size={14} className="text-accent" />
              <span className="text-xs text-text-secondary">Google Drive Ready</span>
              <div className="ml-auto w-2 h-2 rounded-full bg-success"></div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

