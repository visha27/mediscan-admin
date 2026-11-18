import React from 'react';
import { useLocation } from 'react-router-dom';
import { LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Header: React.FC = () => {
  const location = useLocation();
  const { user, logout } = useAuth();

  const getPageTitle = (pathname: string) => {
    if (pathname.startsWith('/dashboard')) return 'Dashboard Overview';
    if (pathname.startsWith('/medicines')) return 'Medicine Catalog';
    if (pathname.startsWith('/batches')) return 'Batch Management';
    if (pathname.startsWith('/reports')) return 'User Reports & Complaints';
    if (pathname.startsWith('/alerts')) return 'Public Safety Alerts';
    return 'Admin Portal';
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
      <div>
        <h2 className="text-lg font-bold text-slate-800">{getPageTitle(location.pathname)}</h2>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-3 pl-3 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 border border-slate-200">
            <UserIcon size={16} />
          </div>
          <div className="hidden sm:block text-right">
            <div className="text-sm font-semibold text-slate-800">{user?.name || 'Administrator'}</div>
            <div className="text-xs text-slate-400 capitalize">{user?.role || 'Admin'}</div>
          </div>
        </div>

        <button
          onClick={logout}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-slate-200 hover:border-red-200"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
};
