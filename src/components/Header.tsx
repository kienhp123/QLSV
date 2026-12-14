import React from 'react';
import { Plus, Database, Users, BarChart3, CalendarDays, CloudCheck, LogIn, LogOut, ShieldCheck, Eye } from 'lucide-react';
import { User } from '../firebase/config';

interface Props {
  currentTab: 'events' | 'statistics';
  onSelectTab: (tab: 'events' | 'statistics') => void;
  onOpenCreate: () => void;
  onOpenDirectory: () => void;
  onOpenDataModal: () => void;
  studentCount: number;
  currentUser: User | null;
  isAdmin: boolean;
  onOpenLogin: () => void;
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
  isAdmin,
  onOpenLogin,
  onLogout,
}) => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-6 h-16">
        {/* Zone 1: Single text element wordmark with Role Badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
            M
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
              MTT64ĐH · Quản Lý Triệu Tập
            </span>
            {isAdmin ? (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Toàn quyền
              </span>
            ) : (
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                <Eye className="w-3.5 h-3.5 text-slate-400" /> Chỉ xem
              </span>
            )}
          </div>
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
            <Database className="w-4 h-4" /> Dữ liệu & Cloud
          </button>
        </nav>

        {/* Zone 3: Auth Status & Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {currentUser ? (
            <div className="flex items-center gap-2 text-xs">
              <span
                className="hidden sm:inline-flex items-center gap-1 text-emerald-700 font-medium"
                title={`Đã đăng nhập: ${currentUser.email}`}
              >
                <CloudCheck className="w-4 h-4 text-emerald-600" />
                <span className="font-mono text-[11px] truncate max-w-[140px]">{currentUser.email}</span>
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                title="Đăng xuất"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-2.5 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg flex items-center gap-1.5 transition-colors"
              title="Đăng nhập tài khoản Cố vấn học tập (hoan101062@st.vimaru.edu.vn)"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-600" />
              <span className="hidden sm:inline">Đăng nhập Cố vấn</span>
              <span className="sm:hidden">Đăng nhập</span>
            </button>
          )}

          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" /> Tạo sự kiện
            </button>
          ) : null}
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
          <Users className="w-3.5 h-3.5" /> Lớp ({studentCount})
        </button>
        <button
          type="button"
          onClick={onOpenDataModal}
          className="flex items-center gap-1 py-1 px-2 text-slate-600"
        >
          <Database className="w-3.5 h-3.5" /> Dữ liệu
        </button>
      </div>
    </header>
  );
};
