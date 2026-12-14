import React, { useState } from 'react';
import { Student, SummonEvent } from '../types';
import { X, Search, Plus, UserCheck, Phone, Mail, FileText, History } from 'lucide-react';
import { StudentHistoryModal } from './StudentHistoryModal';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  onUpdateStudents: (updated: Student[]) => void;
  events: SummonEvent[];
  isAdmin: boolean;
}

export const StudentDirectoryModal: React.FC<Props> = ({
  isOpen,
  onClose,
  students,
  onUpdateStudents,
  events,
  isAdmin,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudentForHistory, setSelectedStudentForHistory] = useState<Student | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // New student state
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newNotes, setNewNotes] = useState('');

  if (!isOpen) return null;

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.studentCode.includes(searchTerm)
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    const updated = students.map((s) =>
      s.studentCode === editingStudent.studentCode ? editingStudent : s
    );
    onUpdateStudents(updated);
    setEditingStudent(null);
  };

  const handleAddNewStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim() || !newName.trim()) return;

    const nextStt = students.length > 0 ? Math.max(...students.map((s) => s.stt)) + 1 : 1;
    const newStudent: Student = {
      stt: nextStt,
      studentCode: newCode.trim(),
      fullName: newName.trim(),
      className: 'MTT64ĐH',
      phone: newPhone.trim(),
      notes: newNotes.trim(),
    };

    onUpdateStudents([...students, newStudent]);
    setIsAddingNew(false);
    setNewCode('');
    setNewName('');
    setNewPhone('');
    setNewNotes('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Danh Sách Sinh Viên Lớp MTT64ĐH ({students.length} sinh viên)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Danh sách quản lý cố vấn học tập · Thông tin sinh viên & lịch sử triệu tập
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo Họ tên hoặc Mã sinh viên (1010xx)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>

          {isAdmin && (
            <button
              type="button"
              onClick={() => setIsAddingNew(true)}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm sinh viên
            </button>
          )}
        </div>

        {/* Add New Student Form (Collapsible) */}
        {isAddingNew && (
          <form
            onSubmit={handleAddNewStudent}
            className="p-4 bg-indigo-50/50 border-b border-indigo-100 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
          >
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Mã sinh viên *</label>
              <input
                type="text"
                placeholder="VD: 101103"
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Họ và tên *</label>
              <input
                type="text"
                placeholder="VD: Nguyễn Văn A"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Số điện thoại</label>
              <input
                type="text"
                placeholder="0987..."
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="px-3 py-1.5 bg-indigo-600 text-white rounded font-medium hover:bg-indigo-700"
              >
                Lưu SV
              </button>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
              >
                Hủy
              </button>
            </div>
          </form>
        )}

        {/* Edit Student Modal / Inline Form */}
        {editingStudent && (
          <form
            onSubmit={handleSaveEdit}
            className="p-4 bg-amber-50/60 border-b border-amber-200 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs"
          >
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Họ và tên</label>
              <input
                type="text"
                value={editingStudent.fullName}
                onChange={(e) => setEditingStudent({ ...editingStudent, fullName: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Số điện thoại</label>
              <input
                type="text"
                value={editingStudent.phone || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })}
                placeholder="Nhập SĐT..."
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-semibold mb-1">Ghi chú (Cán sự/Hoàn cảnh)</label>
              <input
                type="text"
                value={editingStudent.notes || ''}
                onChange={(e) => setEditingStudent({ ...editingStudent, notes: e.target.value })}
                placeholder="Lớp trưởng, Bí thư..."
                className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded focus:border-indigo-600"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="px-3 py-1.5 bg-emerald-600 text-white rounded font-medium hover:bg-emerald-700"
              >
                Cập nhật
              </button>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded hover:bg-slate-300"
              >
                Đóng
              </button>
            </div>
          </form>
        )}

        {/* Student Table */}
        <div className="max-h-[55vh] overflow-y-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-600 font-semibold sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 w-12 text-center">STT</th>
                <th className="py-2.5 px-3 w-24 font-mono">MSV</th>
                <th className="py-2.5 px-3 min-w-[150px]">Họ và Tên</th>
                <th className="py-2.5 px-3 w-20 text-slate-400">Lớp</th>
                <th className="py-2.5 px-3 w-32">Số điện thoại</th>
                <th className="py-2.5 px-3">Ghi chú</th>
                <th className="py-2.5 px-3 w-28 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((s) => (
                <tr key={s.studentCode} className="hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 px-3 text-center font-mono text-slate-400">{s.stt}</td>
                  <td className="py-2.5 px-3 font-mono font-medium text-slate-700">{s.studentCode}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">{s.fullName}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">{s.className}</td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">
                    {s.phone ? (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" /> {s.phone}
                      </span>
                    ) : (
                      <span className="text-slate-300 italic">Chưa có</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{s.notes || '—'}</td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentForHistory(s)}
                        className="px-2 py-1 text-[11px] text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded font-medium flex items-center gap-1"
                        title="Xem lịch sử triệu tập của sinh viên này"
                      >
                        <History className="w-3 h-3" /> Lịch sử
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setEditingStudent(s)}
                          className="px-2 py-1 text-[11px] text-slate-700 bg-slate-100 hover:bg-slate-200 rounded font-medium"
                        >
                          Sửa
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>Tổng số: <strong>{students.length}</strong> sinh viên</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>

      {/* Embedded Student History Modal */}
      <StudentHistoryModal
        isOpen={!!selectedStudentForHistory}
        onClose={() => setSelectedStudentForHistory(null)}
        student={selectedStudentForHistory}
        events={events}
      />
    </div>
  );
};
