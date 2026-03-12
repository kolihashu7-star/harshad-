import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import Audit from './pages/Audit';
import AdminPanel from './pages/AdminPanel';
import Reports from './pages/Reports';
import WhatsApp from './pages/WhatsApp';
import Settings from './pages/Settings';
import Login from './pages/Login';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return React.createElement(Navigate, { to: '/login', replace: true });
  }
  return children;
};

const AppLayout = () => {
  return React.createElement('div', { className: 'flex min-h-screen bg-background' },
    React.createElement(Sidebar, null),
    React.createElement('div', { className: 'flex-1 flex flex-col ml-[260px]' },
      React.createElement(Header, null),
      React.createElement('main', { className: 'flex-1 p-6 mt-16' },
        React.createElement(Routes, null,
          React.createElement(Route, { path: '/', element: React.createElement(Dashboard) }),
          React.createElement(Route, { path: '/customers', element: React.createElement(Customers) }),
          React.createElement(Route, { path: '/audit', element: React.createElement(Audit) }),
          React.createElement(Route, { path: '/admin', element: React.createElement(AdminPanel) }),
          React.createElement(Route, { path: '/reports', element: React.createElement(Reports) }),
          React.createElement(Route, { path: '/whatsapp', element: React.createElement(WhatsApp) }),
          React.createElement(Route, { path: '/settings', element: React.createElement(Settings) })
        )
      )
    )
  );
};

function App() {
  return React.createElement(AppProvider, null,
    React.createElement(Router, null,
      React.createElement(Routes, null,
        React.createElement(Route, { path: '/login', element: React.createElement(Login) }),
        React.createElement(Route, { path: '/*', element: React.createElement(ProtectedRoute, null, React.createElement(AppLayout)) })
      )
    )
  );
}

export default App;
