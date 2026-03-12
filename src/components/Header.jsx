import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Header = () => {
  const location = useLocation();
  const { searchQuery, setSearchQuery, user, logout } = useApp();
  const [showProfile, setShowProfile] = useState(false);

  const getPageTitle = () => {
    const titles = {
      '/': 'Dashboard',
      '/customers': 'Customer Management',
      '/audit': 'Smart Audit',
      '/admin': 'Admin Panel',
      '/reports': 'Reports & PDF',
      '/whatsapp': 'WhatsApp CRM',
      '/settings': 'Settings'
    };
    return titles[location.pathname] || 'Chamunda Digital';
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return React.createElement('header', { className: 'fixed top-0 right-0 left-[260px] h-16 bg-surface/80 backdrop-blur-md border-b border-white/10 z-40 px-6 flex items-center justify-between' },
    React.createElement('div', { className: 'flex items-center gap-4' },
      React.createElement('h2', { className: 'font-heading font-semibold text-xl text-white' }, getPageTitle())
    ),
    React.createElement('div', { className: 'flex items-center gap-4' },
      React.createElement('div', { className: 'relative' },
        React.createElement('input', { type: 'text', placeholder: 'Search...', value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), className: 'input pl-10 pr-4 py-2 w-72 bg-background' })
      ),
      React.createElement('div', { className: 'relative' },
        React.createElement('button', { onClick: () => setShowProfile(!showProfile), className: 'flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition-colors' },
          React.createElement('div', { className: 'w-9 h-9 rounded-xl bg-gradient-to-br from-accent to-warning flex items-center justify-center' },
            React.createElement('span', { className: 'text-white font-medium' }, user?.name?.charAt(0) || 'A')
          )
        ),
        showProfile && React.createElement('div', { className: 'absolute right-0 top-12 w-56 bg-surface rounded-xl shadow-lg border border-white/10 overflow-hidden' },
          React.createElement('div', { className: 'p-4 border-b border-white/10' },
            React.createElement('p', { className: 'font-medium text-white' }, user?.name || 'User'),
            React.createElement('p', { className: 'text-xs text-text-secondary' }, user?.role === 'admin' ? 'Admin' : 'Staff')
          ),
          React.createElement('div', { className: 'p-2' },
            React.createElement('button', { onClick: handleLogout, className: 'w-full text-left px-4 py-2 text-sm text-error hover:bg-error/10 rounded-lg' }, 'Logout')
          )
        )
      )
    )
  );
};

export default Header;
