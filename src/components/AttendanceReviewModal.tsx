import React, { useState, useEffect } from 'react';
import { SummonEvent, Student, AttendanceStatus, EventParticipant } from '../types';
import { X, Check, AlertCircle, Clock, CheckCheck, FileSpreadsheet, Save, Calendar, MapPin } from 'lucide-react';
import { exportEventToExcel } from '../utils/excelExport';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  event: SummonEvent | null;
  studentsMap: Map<string, Student>;
  onSaveAttendance: (updatedEvent: SummonEvent) => void;
  isAdmin: boolean;
}

export const AttendanceReviewModal: React.FC<Props> = ({
  isOpen,
  onClose,
  event,
  studentsMap,
  onSaveAttendance,
  isAdmin,
}) => {
  const [participants, setParticipants] = useState<EventParticipant[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    if (event) {
      // Clone participants to local state
      setParticipants(
        event.participants.map((p) => ({
          ...p,
          status: p.status === 'pending' ? 'present' : p.status, // default suggested to present for review ease
        }))
      );
    }
  }, [event, isOpen]);

  if (!isOpen || !event) return null;

  const handleStatusChange = (studentCode: string, status: AttendanceStatus) => {
    setParticipants((prev) =>
      prev.map((p) => (p.studentCode === studentCode ? { ...p, status } : p))
    );
  };

  const handleNotesChange = (studentCode: string, notes: string) => {
    setParticipants((prev) =>
      prev.map((p) => (p.studentCode === studentCode ? { ...p, notes } : p))
    );
  };

  const markAllAs = (status: AttendanceStatus) => {
    setParticipants((prev) => prev.map((p) => ({ ...p, status })));
  };

  const handleSave = () => {
    const updated: SummonEvent = {
      ...event,
      participants,
      status: 'completed',
      updatedAt: new Date().toISOString(),
    };
    onSaveAttendance(updated);
    onClose();
  };

  // Metrics calculation
  const total = participants.length;
  const presentCount = participants.filter((p) => p.status === 'present').length;
  const excusedCount = participants.filter((p) => p.status === 'absent_excused').length;
  const unexcusedCount = participants.filter((p) => p.status === 'absent_unexcused').length;
  const lateCount = participants.filter((p) => p.status === 'late').length;
  const attendanceRate = total > 0 ? Math.round(((presentCount + lateCount) / total) * 100) : 0;

  const filteredParticipants = participants.filter((p) => {
    const s = studentsMap.get(p.studentCode);
    const nameMatch = s ? s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const codeMatch = p.studentCode.includes(searchQuery);
    if (!nameMatch && !codeMatch) return false;

    if (filterStatus === 'present' && p.status !== 'present') return false;
    if (filterStatus === 'absent' && p.status !== 'absent_excused' && p.status !== 'absent_unexcused') return false;
    if (filterStatus === 'late' && p.status !== 'late') return false;

    return true;
  });

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded border ${
                isAdmin
                  ? 'text-indigo-700 bg-indigo-50 border-indigo-200'
                  : 'text-slate-600 bg-slate-100 border-slate-200'
              }`}>
                {isAdmin ? 'Soát Lại Điểm Danh Sau Sự Kiện' : 'Xem Danh Sách & Kết Quả Điểm Danh'}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono text-slate-600">Lớp MTT64ĐH</span>
              {!isAdmin && (
                <>
                  <span className="text-xs text-slate-400">·</span>
                  <span className="text-[11px] text-amber-700 font-medium">Chế độ xem (Chỉ đọc)</span>
                </>
              )}
            </div>
            <h2 className="text-base font-bold text-slate-900 mt-1">{event.title}</h2>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> {event.date} ({event.startTime} - {event.endTime})
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {event.location}
              </span>
              <span>·</span>
              <span>Cố vấn: <strong>{event.advisorName}</strong></span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time Summary Counters */}
        <div className="p-4 bg-slate-100/70 border-b border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
          <div className="bg-white p-2.5 rounded-lg border border-slate-200">
            <span className="block text-slate-500">Triệu tập</span>
            <span className="font-mono text-lg font-bold text-slate-800">{total}</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-emerald-200">
            <span className="block text-emerald-700 font-medium">Có mặt</span>
            <span className="font-mono text-lg font-bold text-emerald-600">{presentCount}</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-amber-200">
            <span className="block text-amber-700 font-medium">Vắng có phép</span>
            <span className="font-mono text-lg font-bold text-amber-600">{excusedCount}</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-rose-200">
            <span className="block text-rose-700 font-medium">Vắng không phép</span>
            <span className="font-mono text-lg font-bold text-rose-600">{unexcusedCount}</span>
          </div>
          <div className="bg-white p-2.5 rounded-lg border border-indigo-200 col-span-2 sm:col-span-1">
            <span className="block text-indigo-700 font-medium">Tỉ lệ tham gia</span>
            <span className="font-mono text-lg font-bold text-indigo-700">{attendanceRate}%</span>
          </div>
        </div>

        {/* Action & Filter Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2 flex-wrap">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => markAllAs('present')}
                  className="text-xs font-semibold px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-300 rounded-lg hover:bg-emerald-100 flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Đánh dấu tất cả có mặt
                </button>

                <button
                  type="button"
                  onClick={() => markAllAs('absent_unexcused')}
                  className="text-xs font-medium px-2.5 py-1.5 text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Đặt lại tất cả vắng
                </button>
              </>
            ) : (
              <span className="text-xs text-slate-500 italic">
                Chế độ chỉ xem · Đăng nhập email hoan101062@st.vimaru.edu.vn để điểm danh
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 text-xs">
              <span className="text-slate-500">Lọc:</span>
              <button
                type="button"
                onClick={() => setFilterStatus('all')}
                className={`px-2 py-1 rounded text-xs ${
                  filterStatus === 'all'
                    ? 'bg-slate-800 text-white font-medium'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Tất cả ({total})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('present')}
                className={`px-2 py-1 rounded text-xs ${
                  filterStatus === 'present'
                    ? 'bg-emerald-600 text-white font-medium'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                Có mặt ({presentCount})
              </button>
              <button
                type="button"
                onClick={() => setFilterStatus('absent')}
                className={`px-2 py-1 rounded text-xs ${
                  filterStatus === 'absent'
                    ? 'bg-rose-600 text-white font-medium'
                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                Vắng ({excusedCount + unexcusedCount})
              </button>
            </div>

            <input
              type="text"
              placeholder="Tìm SV..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg w-32 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        {/* Attendance Review Table */}
        <div className="max-h-[50vh] overflow-y-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-600 sticky top-0 z-10 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 w-10 text-center">STT</th>
                <th className="py-2.5 px-3 w-20 font-mono">MSV</th>
                <th className="py-2.5 px-3 min-w-[140px]">Họ và Tên</th>
                <th className="py-2.5 px-3 w-[310px]">Trạng thái điểm danh</th>
                <th className="py-2.5 px-3">Ghi chú / Lý do vắng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-400">
                    Không có sinh viên trong bộ lọc này
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p, idx) => {
                  const s = studentsMap.get(p.studentCode);
                  const fullName = s ? s.fullName : p.studentCode;
                  const stt = s ? s.stt : idx + 1;

                  return (
                    <tr
                      key={p.studentCode}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        p.status === 'absent_unexcused'
                          ? 'bg-rose-50/30'
                          : p.status === 'absent_excused'
                          ? 'bg-amber-50/30'
                          : ''
                      }`}
                    >
                      <td className="py-2.5 px-3 text-center font-mono text-slate-400">{stt}</td>
                      <td className="py-2.5 px-3 font-mono font-medium text-slate-700">{p.studentCode}</td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{fullName}</td>
                      <td className="py-2.5 px-3">
                        {isAdmin ? (
                          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100 gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.studentCode, 'present')}
                              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                p.status === 'present'
                                  ? 'bg-emerald-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Có mặt
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.studentCode, 'late')}
                              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                p.status === 'late'
                                  ? 'bg-orange-500 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Muộn
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.studentCode, 'absent_excused')}
                              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                p.status === 'absent_excused'
                                  ? 'bg-amber-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              Có phép
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(p.studentCode, 'absent_unexcused')}
                              className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                p.status === 'absent_unexcused'
                                  ? 'bg-rose-600 text-white shadow-xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              K.phép
                            </button>
                          </div>
                        ) : (
                          <div>
                            {p.status === 'present' && (
                              <span className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">
                                Có mặt
                              </span>
                            )}
                            {p.status === 'late' && (
                              <span className="text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded font-semibold">
                                Đi muộn
                              </span>
                            )}
                            {p.status === 'absent_excused' && (
                              <span className="text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded font-semibold">
                                Vắng có phép
                              </span>
                            )}
                            {p.status === 'absent_unexcused' && (
                              <span className="text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded font-semibold">
                                Vắng không phép
                              </span>
                            )}
                            {p.status === 'pending' && (
                              <span className="text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                                Chưa điểm danh
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 px-3">
                        {isAdmin ? (
                          <input
                            type="text"
                            value={p.notes || ''}
                            onChange={(e) => handleNotesChange(p.studentCode, e.target.value)}
                            placeholder="Nhập lý do vắng, ghi chú..."
                            className="w-full px-2 py-1 text-xs border border-slate-200 rounded focus:outline-none focus:border-indigo-600 bg-white"
                          />
                        ) : (
                          <span className="text-slate-600">{p.notes || '—'}</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const tempEvent: SummonEvent = {
                  ...event,
                  participants,
                  status: 'completed',
                  updatedAt: new Date().toISOString(),
                };
                exportEventToExcel(tempEvent, studentsMap);
              }}
              className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition-colors"
              title="Xuất file Excel kết quả điểm danh thực tế kèm trạng thái và ghi chú"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Xuất Excel Điểm Danh
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors"
            >
              Đóng
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={handleSave}
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-4 h-4" />
                Lưu Kết Quả Điểm Danh
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
