import React, { useState, useEffect } from 'react';
import { Student, SummonEvent, StudentStats } from '../types';
import { SmartStudentSelector } from './SmartStudentSelector';
import { X, Calendar, Clock, MapPin, Building, Shirt, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { exportEventToExcel } from '../utils/excelExport';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (event: SummonEvent) => void;
  editingEvent?: SummonEvent | null;
  students: Student[];
  studentsMap: Map<string, Student>;
  statsMap?: Map<string, StudentStats>;
  defaultAdvisorName: string;
}

export const EventFormModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onSave,
  editingEvent,
  students,
  studentsMap,
  statsMap,
  defaultAdvisorName,
}) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('11:00');
  const [location, setLocation] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [dressCode, setDressCode] = useState('Trang phục lịch sự / Đồng phục');
  const [description, setDescription] = useState('');
  const [advisorName, setAdvisorName] = useState(defaultAdvisorName);
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (editingEvent) {
      setTitle(editingEvent.title);
      setDate(editingEvent.date);
      setStartTime(editingEvent.startTime);
      setEndTime(editingEvent.endTime);
      setLocation(editingEvent.location);
      setOrganizer(editingEvent.organizer || '');
      setDressCode(editingEvent.dressCode || '');
      setDescription(editingEvent.description || '');
      setAdvisorName(editingEvent.advisorName || defaultAdvisorName);
      setSelectedCodes(editingEvent.participants.map((p) => p.studentCode));
    } else {
      // Default for new event
      setTitle('');
      const today = new Date().toISOString().slice(0, 10);
      setDate(today);
      setStartTime('08:00');
      setEndTime('11:00');
      setLocation('Hội trường Lớn (Nhà A1)');
      setOrganizer('Khoa Công nghệ Thông tin');
      setDressCode('Áo sơ mi trắng / Trang phục lịch sự');
      setDescription('');
      setAdvisorName(defaultAdvisorName);
      setSelectedCodes([]);
    }
    setErrors({});
  }, [editingEvent, isOpen, defaultAdvisorName]);

  if (!isOpen) return null;

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!title.trim()) errs.title = 'Vui lòng nhập tên sự kiện triệu tập';
    if (!date) errs.date = 'Vui lòng chọn ngày diễn ra';
    if (!location.trim()) errs.location = 'Vui lòng nhập địa điểm triệu tập';
    if (selectedCodes.length === 0) errs.participants = 'Vui lòng chọn ít nhất 1 sinh viên tham gia';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const buildEventObject = (): SummonEvent => {
    const existingParticipantsMap = new Map(
      (editingEvent?.participants || []).map((p) => [p.studentCode, p])
    );

    const participants = selectedCodes.map((code) => {
      const existing = existingParticipantsMap.get(code);
      return {
        studentCode: code,
        status: existing?.status || 'pending',
        notes: existing?.notes,
        checkInTime: existing?.checkInTime,
      };
    });

    const now = new Date().toISOString();

    return {
      id: editingEvent ? editingEvent.id : `evt-${Date.now()}`,
      title: title.trim(),
      date,
      startTime,
      endTime,
      location: location.trim(),
      organizer: organizer.trim() || 'Cố vấn học tập / Khoa',
      dressCode: dressCode.trim(),
      description: description.trim(),
      advisorName: advisorName.trim() || defaultAdvisorName,
      participants,
      status: editingEvent ? editingEvent.status : 'upcoming',
      createdAt: editingEvent ? editingEvent.createdAt : now,
      updatedAt: now,
    };
  };

  const handleSubmit = (e: React.FormEvent, exportImmediately: boolean = false) => {
    e.preventDefault();
    if (!validate()) return;

    const event = buildEventObject();
    onSave(event);

    if (exportImmediately) {
      exportEventToExcel(event, studentsMap);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {editingEvent ? 'Chỉnh Sửa Sự Kiện Triệu Tập' : 'Tạo Sự Kiện Triệu Tập Sinh Viên'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lớp MTT64ĐH · Cố vấn học tập phân công và xuất danh sách Excel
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

        {/* Form Body */}
        <form onSubmit={(e) => handleSubmit(e, false)} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tên sự kiện triệu tập <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="VD: Hội nghị Đối thoại Sinh viên và BGH, Lễ Khai mạc Tuần lễ Nghiên cứu..."
              className={`w-full px-3 py-2 text-sm bg-white border rounded-lg focus:outline-none focus:ring-1 ${
                errors.title
                  ? 'border-rose-400 focus:ring-rose-400'
                  : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600'
              }`}
            />
            {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
          </div>

          {/* Date & Time Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> Ngày diễn ra <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
              {errors.date && <p className="text-xs text-rose-500 mt-1">{errors.date}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> Giờ bắt đầu
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> Giờ kết thúc
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Location & Organizer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" /> Địa điểm tham dự <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="VD: Hội trường Lớn (A1), Phòng H1.305, Sân bóng..."
                className={`w-full px-3 py-1.5 text-xs bg-white border rounded-lg focus:outline-none focus:ring-1 ${
                  errors.location
                    ? 'border-rose-400 focus:ring-rose-400'
                    : 'border-slate-300 focus:border-indigo-600 focus:ring-indigo-600'
                }`}
              />
              {errors.location && <p className="text-xs text-rose-500 mt-1">{errors.location}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-slate-500" /> Đơn vị tổ chức / Triệu tập
              </label>
              <input
                type="text"
                value={organizer}
                onChange={(e) => setOrganizer(e.target.value)}
                placeholder="VD: Đoàn Trường, Khoa CNTT, Phòng CTSV..."
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Dress code & Advisor Name */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <Shirt className="w-3.5 h-3.5 text-slate-500" /> Trang phục / Yêu cầu
              </label>
              <input
                type="text"
                value={dressCode}
                onChange={(e) => setDressCode(e.target.value)}
                placeholder="VD: Áo đồng phục, Sơ mi trắng, Áo Đoàn..."
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cố vấn học tập phụ trách
              </label>
              <input
                type="text"
                value={advisorName}
                onChange={(e) => setAdvisorName(e.target.value)}
                placeholder="Tên Cố vấn học tập"
                className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nội dung triệu tập / Ghi chú cho sinh viên
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ghi chú chi tiết mục đích triệu tập, tài liệu cần mang theo, liên hệ lớp trưởng..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600"
            />
          </div>

          {/* Student Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-800">
                Tích chọn sinh viên tham dự theo danh sách lớp <span className="text-rose-500">*</span>
              </label>
              <span className="text-xs text-slate-500">
                Tự động hỗ trợ chọn công bằng theo số lần tham dự
              </span>
            </div>
            {errors.participants && (
              <p className="text-xs text-rose-500 mb-1">{errors.participants}</p>
            )}
            <SmartStudentSelector
              students={students}
              selectedCodes={selectedCodes}
              onChange={setSelectedCodes}
              statsMap={statsMap}
            />
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Hủy bỏ
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={(e) => handleSubmit(e, true)}
                className="px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition-colors"
                title="Lưu sự kiện và tự động tải file Excel danh sách triệu tập về máy"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                Lưu & Xuất Excel ngay
              </button>

              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {editingEvent ? 'Cập nhật sự kiện' : 'Lưu sự kiện'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
