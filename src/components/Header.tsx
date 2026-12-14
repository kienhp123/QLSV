import React from 'react';
import { Plus, Database, Users, BarChart3, CalendarDays, Cloud, CloudCheck, LogIn, LogOut } from 'lucide-react';
import { User } from '../firebase/config';

interface Props {
  currentTab: 'events' | 'statistics';
  onSelectTab: (tab: 'events' | 'statistics') => void;
  onOpenCreate: () => void;
  onOpenDirectory: () => void;
  onOpenDataModal: () => void;
  studentCount: number;
  currentUser: User | null;
  onLogin: () => void;
  onLogout: () => void;
}

export const Header: React.FC<Props> = ({
  currentTab,
  onSelectTab,
  onOpenCreate,
  onOpenDirectory,
  onOpenDataModal,
  studentCount,
  currentUser,
  onLogin,
  onLogout,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-8 h-16">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            M
          </div>
          <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            MTT64ĐH · Quản Lý Triệu Tập
          </span>
        </div>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onSelectTab('events')}
            className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'events'
                ? 'text-indigo-600 font-semibold border-b-2 border-indigo-600 pb-0.5'
                : 'hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-4 h-4" /> Sự kiện
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('statistics')}
            className={`flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              currentTab === 'statistics'
                ? 'text-indigo-600 font-semibold border-b-2 border-indigo-600 pb-0.5'
                : 'hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Thống kê & Báo cáo
          </button>

          <button
            type="button"
            onClick={onOpenDirectory}
            className="flex items-center gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Users className="w-4 h-4" /> Danh sách lớp ({studentCount})
          </button>

          <button
            type="button"
            onClick={onOpenDataModal}
            className="flex items-center gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
          >
            <Database className="w-4 h-4" /> Sao lưu dữ liệu
          </button>
        </nav>

        {/* Zone 3: Cloud Sync status + 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2 text-xs">
              <span className="hidden sm:inline-flex items-center gap-1 text-emerald-700 font-medium" title="Đã kết nối cơ sở dữ liệu Firebase Cloud">
                <CloudCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-mono text-[11px] truncate max-w-[120px]">{currentUser.email || 'Cloud'}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                title="Đăng xuất khỏi Firebase"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onLogin}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              title="Đăng nhập tài khoản Google để lưu trữ tự động lên đám mây Firebase miễn phí"
            >
              <Cloud className="w-3.5 h-3.5 text-indigo-600" /> Đồng bộ Cloud
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCreate}
            className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" /> Tạo sự kiện
          </button>
        </div>
      </div>

      {/* Mobile nav row */}
      <div className="flex md:hidden items-center justify-around border-t border-slate-100 bg-slate-50 px-2 py-2 text-xs font-medium">
        <button
          type="button"
          onClick={() => onSelectTab('events')}
          className={`flex items-center gap-1 py-1 px-2 rounded ${
            currentTab === 'events' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5" /> Sự kiện
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('statistics')}
          className={`flex items-center gap-1 py-1 px-2 rounded ${
            currentTab === 'statistics' ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" /> Thống kê
        </button>
        <button
          type="button"
          onClick={onOpenDirectory}
          className="flex items-center gap-1 py-1 px-2 text-slate-600"
        >
          <Users className="w-3.5 h-3.5" /> Lớp (37)
        </button>
        <button
          type="button"
          onClick={onOpenDataModal}
          className="flex items-center gap-1 py-1 px-2 text-slate-600"
        >
          <Database className="w-3.5 h-3.5" /> Sao lưu
        </button>
      </div>
    </header>
  );
};
