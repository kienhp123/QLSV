import React, { useState, useEffect, useMemo } from 'react';
import { Student, SummonEvent, StudentStats } from './types';
import {
  getStoredStudents,
  saveStoredStudents,
  getStoredEvents,
  saveStoredEvents,
  getStoredAdvisorName,
  saveStoredAdvisorName,
} from './utils/storage';
import { Header } from './components/Header';
import { EventList } from './components/EventList';
import { EventFormModal } from './components/EventFormModal';
import { AttendanceReviewModal } from './components/AttendanceReviewModal';
import { StatisticsView } from './components/StatisticsView';
import { StudentDirectoryModal } from './components/StudentDirectoryModal';
import { DataManagementModal } from './components/DataManagementModal';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [events, setEvents] = useState<SummonEvent[]>([]);
  const [advisorName, setAdvisorName] = useState<string>('Cố vấn học tập lớp MTT64ĐH');
  const [currentTab, setCurrentTab] = useState<'events' | 'statistics'>('events');

  // Modals state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SummonEvent | null>(null);
  const [reviewingEvent, setReviewingEvent] = useState<SummonEvent | null>(null);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load initial data from localStorage
  useEffect(() => {
    setStudents(getStoredStudents());
    setEvents(getStoredEvents());
    setAdvisorName(getStoredAdvisorName());
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const studentsMap = useMemo(() => {
    return new Map(students.map((s) => [s.studentCode, s]));
  }, [students]);

  // Overall student stats map for smart selector fairness distribution
  const statsMap = useMemo(() => {
    const map = new Map<string, StudentStats>();
    students.forEach((s) => {
      let totalSummoned = 0;
      let attended = 0;
      let absentExcused = 0;
      let absentUnexcused = 0;
      let late = 0;

      events.forEach((evt) => {
        const p = evt.participants.find((part) => part.studentCode === s.studentCode);
        if (p) {
          totalSummoned++;
          if (p.status === 'present') attended++;
          else if (p.status === 'late') {
            late++;
            attended++;
          } else if (p.status === 'absent_excused') absentExcused++;
          else if (p.status === 'absent_unexcused') absentUnexcused++;
        }
      });

      const attendanceRate = totalSummoned > 0 ? Math.round((attended / totalSummoned) * 100) : 0;
      map.set(s.studentCode, {
        student: s,
        totalSummoned,
        attended,
        absentExcused,
        absentUnexcused,
        late,
        attendanceRate,
      });
    });
    return map;
  }, [students, events]);

  // Event handlers
  const handleSaveEvent = (savedEvent: SummonEvent) => {
    const exists = events.some((e) => e.id === savedEvent.id);
    let updated: SummonEvent[];
    if (exists) {
      updated = events.map((e) => (e.id === savedEvent.id ? savedEvent : e));
      showToast('Đã cập nhật thông tin sự kiện!');
    } else {
      updated = [savedEvent, ...events];
      showToast('Đã tạo sự kiện triệu tập mới thành công!');
    }
    setEvents(updated);
    saveStoredEvents(updated);
    setEditingEvent(null);
  };

  const handleSaveAttendance = (reviewedEvent: SummonEvent) => {
    const updated = events.map((e) => (e.id === reviewedEvent.id ? reviewedEvent : e));
    setEvents(updated);
    saveStoredEvents(updated);
    setReviewingEvent(null);
    showToast('Đã lưu kết quả soát điểm danh sự kiện!');
  };

  const handleDeleteEvent = (id: string) => {
    const updated = events.filter((e) => e.id !== id);
    setEvents(updated);
    saveStoredEvents(updated);
    showToast('Đã xóa sự kiện.');
  };

  const handleUpdateStudents = (updatedStudents: Student[]) => {
    setStudents(updatedStudents);
    saveStoredStudents(updatedStudents);
    showToast('Đã cập nhật danh sách sinh viên lớp MTT64ĐH.');
  };

  const handleUpdateAdvisorName = (name: string) => {
    setAdvisorName(name);
    saveStoredAdvisorName(name);
    showToast('Đã lưu tên Cố vấn học tập.');
  };

  const handleReloadAllData = () => {
    setStudents(getStoredStudents());
    setEvents(getStoredEvents());
    setAdvisorName(getStoredAdvisorName());
    showToast('Dữ liệu đã được làm mới!');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header Bar */}
      <Header
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onOpenCreate={() => {
          setEditingEvent(null);
          setIsEventModalOpen(true);
        }}
        onOpenDirectory={() => setIsDirectoryOpen(true)}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        studentCount={students.length}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentTab === 'events' ? (
          <EventList
            events={events}
            studentsMap={studentsMap}
            onOpenCreate={() => {
              setEditingEvent(null);
              setIsEventModalOpen(true);
            }}
            onOpenEdit={(evt) => {
              setEditingEvent(evt);
              setIsEventModalOpen(true);
            }}
            onOpenReview={(evt) => setReviewingEvent(evt)}
            onDeleteEvent={handleDeleteEvent}
          />
        ) : (
          <StatisticsView
            students={students}
            events={events}
            advisorName={advisorName}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 px-6 text-xs text-slate-500 text-center">
        <p>
          Hệ Thống Quản Lý Triệu Tập & Điểm Danh Sinh Viên · Nhóm: <strong>MTT64ĐH</strong> (37 Sinh Viên)
        </p>
        <p className="text-slate-400 mt-0.5">
          Dành cho Cố vấn học tập · Hỗ trợ xuất Excel (.xlsx), soát điểm danh, thống kê và xuất báo cáo PDF chuẩn A4
        </p>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Create / Edit Event Modal */}
      <EventFormModal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(null);
        }}
        onSave={handleSaveEvent}
        editingEvent={editingEvent}
        students={students}
        studentsMap={studentsMap}
        statsMap={statsMap}
        defaultAdvisorName={advisorName}
      />

      {/* Attendance Review Modal */}
      <AttendanceReviewModal
        isOpen={!!reviewingEvent}
        onClose={() => setReviewingEvent(null)}
        event={reviewingEvent}
        studentsMap={studentsMap}
        onSaveAttendance={handleSaveAttendance}
      />

      {/* Class Directory Modal */}
      <StudentDirectoryModal
        isOpen={isDirectoryOpen}
        onClose={() => setIsDirectoryOpen(false)}
        students={students}
        onUpdateStudents={handleUpdateStudents}
        events={events}
      />

      {/* Data Management / Backup Modal */}
      <DataManagementModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        advisorName={advisorName}
        onUpdateAdvisorName={handleUpdateAdvisorName}
        onReloadAllData={handleReloadAllData}
      />
    </div>
  );
}
