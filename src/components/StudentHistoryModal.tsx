import React from 'react';
import { Student, SummonEvent, AttendanceStatus } from '../types';
import { X, Calendar, MapPin, CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  student: Student | null;
  events: SummonEvent[];
}

export const StudentHistoryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  student,
  events,
}) => {
  if (!isOpen || !student) return null;

  // Filter events where student was a participant
  const studentEvents = events
    .filter((e) => e.participants.some((p) => p.studentCode === student.studentCode))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getParticipation = (e: SummonEvent) => {
    return e.participants.find((p) => p.studentCode === student.studentCode);
  };

  const totalSummoned = studentEvents.length;
  const attendedCount = studentEvents.filter((e) => {
    const p = getParticipation(e);
    return p?.status === 'present' || p?.status === 'late';
  }).length;
  const excusedCount = studentEvents.filter((e) => getParticipation(e)?.status === 'absent_excused').length;
  const unexcusedCount = studentEvents.filter((e) => getParticipation(e)?.status === 'absent_unexcused').length;
  const rate = totalSummoned > 0 ? Math.round((attendedCount / totalSummoned) * 100) : 0;

  const renderStatusBadge = (status?: AttendanceStatus) => {
    switch (status) {
      case 'present':
        return (
          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" /> Có mặt
          </span>
        );
      case 'late':
        return (
          <span className="inline-flex items-center gap-1 text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded text-xs font-semibold">
            <Clock className="w-3.5 h-3.5" /> Đi muộn
          </span>
        );
      case 'absent_excused':
        return (
          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-xs font-semibold">
            <AlertTriangle className="w-3.5 h-3.5" /> Vắng có phép
          </span>
        );
      case 'absent_unexcused':
        return (
          <span className="inline-flex items-center gap-1 text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded text-xs font-semibold">
            <XCircle className="w-3.5 h-3.5" /> Vắng không phép
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded text-xs font-medium">
            Chưa diễn ra
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                MSV: {student.studentCode}
              </span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-mono text-slate-500">STT: {student.stt}</span>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs font-semibold text-slate-700">Lớp {student.className}</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{student.fullName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Participation Stats Summary */}
        <div className="p-4 bg-slate-100/70 border-b border-slate-200 grid grid-cols-4 gap-2 text-center text-xs">
          <div className="bg-white p-2 rounded-lg border border-slate-200">
            <span className="text-slate-500 block">Được triệu tập</span>
            <span className="font-mono text-base font-bold text-slate-800">{totalSummoned} sự kiện</span>
          </div>
          <div className="bg-white p-2 rounded-lg border border-emerald-200">
            <span className="text-emerald-700 block font-medium">Có mặt</span>
            <span className="font-mono text-base font-bold text-emerald-600">{attendedCount}</span>
          </div>
          <div className="bg-white p-2 rounded-lg border border-rose-200">
            <span className="text-rose-700 block font-medium">Vắng mặt</span>
            <span className="font-mono text-base font-bold text-rose-600">{excusedCount + unexcusedCount}</span>
          </div>
          <div className="bg-white p-2 rounded-lg border border-indigo-200">
            <span className="text-indigo-700 block font-medium">Tỉ lệ tham gia</span>
            <span className="font-mono text-base font-bold text-indigo-700">{rate}%</span>
          </div>
        </div>

        {/* Events History List */}
        <div className="p-4 max-h-[55vh] overflow-y-auto space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Lịch Sử Các Sự Kiện Được Triệu Tập ({studentEvents.length})
          </h3>

          {studentEvents.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-lg">
              Sinh viên này chưa được triệu tập sự kiện nào
            </div>
          ) : (
            studentEvents.map((evt) => {
              const part = getParticipation(evt);

              return (
                <div
                  key={evt.id}
                  className="p-3 rounded-lg border border-slate-200 bg-white hover:border-slate-300 transition-colors text-xs space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-slate-900 text-sm">{evt.title}</h4>
                    <div>{renderStatusBadge(part?.status)}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-slate-500">
                    <span className="flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" /> {evt.date} ({evt.startTime} - {evt.endTime})
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {evt.location}
                    </span>
                  </div>

                  {part?.notes && (
                    <div className="mt-1 text-slate-700 bg-slate-50 p-1.5 rounded border border-slate-100">
                      <strong>Ghi chú / Lý do:</strong> {part.notes}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
