import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, FileText, Users, BarChart3,
  LogOut, Menu, X, Shield, ChevronRight
} from 'lucide-react';

const navItems = [
  { path: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/admin/candidates', label: 'Candidates', icon: Users },
];

export default function AdminLayout({ children, title, breadcrumbs = [] }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-blue-900 transition-all duration-300 flex flex-col shadow-xl z-20`}>
        {/* Logo */}
        <div className="bg-blue-950 p-4 flex items-center gap-3">
          <Shield size={24} className="text-white flex-shrink-0" />
          {sidebarOpen && <span className="text-white font-bold text-sm tracking-tight">AI Proctoring</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 mt-2">
          {navItems.map(item => {
            const Icon = item.icon;
            const active = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${active ? 'bg-blue-800 text-white font-semibold shadow-inner' : 'text-blue-100 hover:bg-blue-800/50 hover:text-white'
                  }`}>
                <Icon size={20} className="flex-shrink-0" />
                {sidebarOpen && <span className="text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* User info */}
        <div className="p-3 border-t border-blue-800">
          {sidebarOpen && (
            <div className="mb-2 px-3 py-2">
              <p className="text-xs font-bold text-white truncate">{user?.name}</p>
              <p className="text-xs text-blue-300">Administrator</p>
            </div>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-white hover:bg-red-500 rounded-lg transition-all">
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-blue-100 px-6 py-4 flex items-center gap-4">
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-blue-900 hover:text-blue-700 transition-colors">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-2 text-sm text-slate-500">
            {breadcrumbs.map((crumb, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight size={14} className="text-slate-300" />}
                {crumb.path ? (
                  <Link to={crumb.path} className="hover:text-blue-900 transition-colors">{crumb.label}</Link>
                ) : (
                  <span className="text-blue-900 font-bold">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">
          {title && <h1 className="text-2xl font-bold text-blue-950 mb-6">{title}</h1>}
          {children}
        </main>
      </div>
    </div>
  );
}
