import React, { useState } from 'react';
import { SummonEvent, Student } from '../types';
import { Calendar, Clock, MapPin, Users, FileSpreadsheet, CheckSquare, Edit, Trash2, Search, Plus, Building, Shirt } from 'lucide-react';
import { exportEventToExcel } from '../utils/excelExport';

interface Props {
  events: SummonEvent[];
  studentsMap: Map<string, Student>;
  onOpenCreate: () => void;
  onOpenEdit: (event: SummonEvent) => void;
  onOpenReview: (event: SummonEvent) => void;
  onDeleteEvent: (id: string) => void;
  isAdmin: boolean;
  onOpenLogin: () => void;
}

export const EventList: React.FC<Props> = ({
  events,
  studentsMap,
  onOpenCreate,
  onOpenEdit,
  onOpenReview,
  onDeleteEvent,
  isAdmin,
  onOpenLogin,
}) => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed'>('all');
  const [search, setSearch] = useState('');

  const filtered = events
    .filter((e) => {
      if (filter !== 'all' && e.status !== filter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        e.title.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        (e.organizer && e.organizer.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="space-y-4">
      {/* Read-Only Notice for Visitors */}
      {!isAdmin && (
        <div className="p-3.5 bg-amber-50/90 border border-amber-200 rounded-xl text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-amber-950">Chế độ xem thông tin:</span>
            <span>
              Bạn có thể xem các sự kiện, kiểm tra danh sách và xuất file Excel. Để tạo sự kiện, sửa đổi hoặc soát điểm danh, vui lòng đăng nhập với email{' '}
              <strong className="font-mono text-indigo-900 font-bold">hoan101062@st.vimaru.edu.vn</strong>.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-md shadow-xs transition-colors shrink-0"
          >
            Đăng nhập Cố vấn
          </button>
        </div>
      )}

      {/* Top Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Tất cả ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('upcoming')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filter === 'upcoming'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sắp diễn ra ({events.filter((e) => e.status === 'upcoming').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('completed')}
            className={`px-3 py-1.5 font-medium rounded-md transition-colors ${
              filter === 'completed'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Đã soát điểm danh ({events.filter((e) => e.status === 'completed').length})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-sm">
          <div className="relative w-full">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo tên sự kiện, địa điểm, đơn vị..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>
          {isAdmin ? (
            <button
              type="button"
              onClick={onOpenCreate}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs whitespace-nowrap transition-colors"
            >
              <Plus className="w-4 h-4" /> Tạo sự kiện
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg flex items-center gap-1.5 shadow-xs whitespace-nowrap transition-colors"
              title="Đăng nhập để tạo sự kiện mới"
            >
              <Plus className="w-4 h-4 text-slate-500" /> Tạo sự kiện
            </button>
          )}
        </div>
      </div>

      {/* Events Grid / List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-800">Không tìm thấy sự kiện triệu tập nào</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {events.length === 0
              ? 'Chưa có sự kiện nào được tạo. Hãy tạo sự kiện triệu tập đầu tiên cho lớp MTT64ĐH.'
              : 'Không có sự kiện nào khớp với bộ lọc hoặc từ khóa tìm kiếm.'}
          </p>
          {events.length === 0 && (
            <button
              type="button"
              onClick={onOpenCreate}
              className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg inline-flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" /> Tạo sự kiện mới ngay
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((evt) => {
            const isCompleted = evt.status === 'completed';
            const totalSummoned = evt.participants.length;
            const presentCount = evt.participants.filter(
              (p) => p.status === 'present' || p.status === 'late'
            ).length;
            const excusedCount = evt.participants.filter((p) => p.status === 'absent_excused').length;
            const unexcusedCount = evt.participants.filter((p) => p.status === 'absent_unexcused').length;

            return (
              <div
                key={evt.id}
                className="bg-white rounded-xl border border-slate-200 shadow-xs hover:border-slate-300 transition-all p-5"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  {/* Left Column: Event Details */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded ${
                          isCompleted
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {isCompleted ? 'Đã soát điểm danh' : 'Sắp diễn ra'}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-mono text-slate-500">Lớp MTT64ĐH</span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs text-slate-600">
                        Cố vấn: <strong>{evt.advisorName}</strong>
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900">{evt.title}</h3>

                    {/* Metadata strip */}
                    <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-600">
                      <span className="flex items-center gap-1 font-mono font-medium text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-indigo-600" /> {evt.date}
                      </span>
                      <span className="flex items-center gap-1 font-mono">
                        <Clock className="w-3.5 h-3.5 text-slate-400" /> {evt.startTime} - {evt.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-500" /> {evt.location}
                      </span>
                      {evt.organizer && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Building className="w-3.5 h-3.5 text-slate-400" /> {evt.organizer}
                        </span>
                      )}
                      {evt.dressCode && (
                        <span className="flex items-center gap-1 text-slate-500">
                          <Shirt className="w-3.5 h-3.5 text-slate-400" /> {evt.dressCode}
                        </span>
                      )}
                    </div>

                    {evt.description && (
                      <p className="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        {evt.description}
                      </p>
                    )}

                    {/* Participant Summary */}
                    <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                        <Users className="w-4 h-4 text-indigo-600" />
                        <span>Triệu tập:</span>
                        <strong className="font-mono text-indigo-700 font-bold">{totalSummoned}</strong>
                        <span className="text-slate-400">/ 37 SV</span>
                      </div>

                      {isCompleted ? (
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            Có mặt: <strong>{presentCount}</strong>
                          </span>
                          {excusedCount > 0 && (
                            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                              Vắng CP: <strong>{excusedCount}</strong>
                            </span>
                          )}
                          {unexcusedCount > 0 && (
                            <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                              Vắng KP: <strong>{unexcusedCount}</strong>
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-500 italic">
                          Chưa đến giờ hoặc chưa soát điểm danh
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 shrink-0">
                    {/* Primary Button: Soát lại sinh viên / Xem danh sách */}
                    <button
                      type="button"
                      onClick={() => onOpenReview(evt)}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 shadow-xs transition-colors ${
                        isCompleted
                          ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                          : isAdmin
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      {isCompleted
                        ? isAdmin
                          ? 'Soát lại điểm danh'
                          : 'Xem điểm danh'
                        : isAdmin
                        ? 'Điểm danh / Soát SV'
                        : 'Xem danh sách SV'}
                    </button>

                    {/* Excel Export Button: Open to all */}
                    <button
                      type="button"
                      onClick={() => exportEventToExcel(evt, studentsMap)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition-colors"
                      title="Xuất file Excel tải về máy: DanhSachTrieuTap_[TenSuKien]_[YYYYMMDD].xlsx"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      Xuất Excel (.xlsx)
                    </button>

                    {/* Edit & Delete: Admin Only */}
                    {isAdmin && (
                      <div className="flex items-center gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() => onOpenEdit(evt)}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="Chỉnh sửa sự kiện"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Bạn có chắc muốn xóa sự kiện "${evt.title}"?`)) {
                              onDeleteEvent(evt.id);
                            }
                          }}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          title="Xóa sự kiện"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
