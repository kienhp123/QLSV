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
import {
  auth,
  onAuthStateChanged,
  loginWithGoogle,
  logoutUser,
  User,
} from './firebase/config';
import {
  subscribeAllEvents,
  saveEventToFirestore,
  deleteEventFromFirestore,
  saveClassDataToFirestore,
  loadClassDataFromFirestore,
  isUserAdmin,
} from './firebase/services';
import { Header } from './components/Header';
import { EventList } from './components/EventList';
import { EventFormModal } from './components/EventFormModal';
import { AttendanceReviewModal } from './components/AttendanceReviewModal';
import { StatisticsView } from './components/StatisticsView';
import { StudentDirectoryModal } from './components/StudentDirectoryModal';
import { DataManagementModal } from './components/DataManagementModal';
import { LoginModal } from './components/LoginModal';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [students, setStudents] = useState<Student[]>([]);
  const [events, setEvents] = useState<SummonEvent[]>([]);
  const [advisorName, setAdvisorName] = useState<string>('Cố vấn học tập lớp MTT64ĐH');
  const [currentTab, setCurrentTab] = useState<'events' | 'statistics'>('events');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [adminOverrideEmail, setAdminOverrideEmail] = useState<string | null>(() => {
    return sessionStorage.getItem('mtt64dh_admin_override');
  });

  // Modals state
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<SummonEvent | null>(null);
  const [reviewingEvent, setReviewingEvent] = useState<SummonEvent | null>(null);
  const [isDirectoryOpen, setIsDirectoryOpen] = useState(false);
  const [isDataModalOpen, setIsDataModalOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Active user email & admin role check
  const activeEmail = currentUser?.email || adminOverrideEmail;
  const isAdmin = isUserAdmin(activeEmail);

  // Load initial local data
  useEffect(() => {
    setStudents(getStoredStudents());
    setEvents(getStoredEvents());
    setAdvisorName(getStoredAdvisorName());
  }, []);

  // Public real-time listener for events (Students & guests can see all events without login)
  useEffect(() => {
    const unsubscribeEvents = subscribeAllEvents(
      (cloudEvents) => {
        if (cloudEvents && cloudEvents.length > 0) {
          setEvents(cloudEvents);
          saveStoredEvents(cloudEvents);
        }
      },
      (error) => {
        console.warn('Real-time events sync note:', error);
      }
    );

    // Also fetch cloud class roster if available
    loadClassDataFromFirestore('MTT64DH').then((cloudClass) => {
      if (cloudClass && cloudClass.students && cloudClass.students.length > 0) {
        setStudents(cloudClass.students);
        saveStoredStudents(cloudClass.students);
        if (cloudClass.advisorName) {
          setAdvisorName(cloudClass.advisorName);
          saveStoredAdvisorName(cloudClass.advisorName);
        }
      }
    });

    return () => {
      if (unsubscribeEvents) unsubscribeEvents();
    };
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const userIsAdmin = isUserAdmin(user.email);
        if (userIsAdmin) {
          showToast(`Đã đăng nhập Cố vấn học tập (${user.email}) - Toàn quyền`);
        } else {
          showToast(`Đăng nhập thành công (${user.email}) - Quyền xem thông tin`);
        }

        // If admin first logs in and cloud has no class data, seed initial data
        if (userIsAdmin) {
          try {
            const cloudClass = await loadClassDataFromFirestore('MTT64DH');
            if (!cloudClass) {
              const currentLocalStudents = getStoredStudents();
              const currentLocalAdvisor = getStoredAdvisorName();
              await saveClassDataToFirestore(
                'MTT64DH',
                currentLocalAdvisor,
                currentLocalStudents,
                user.uid
              );
            }
          } catch (err) {
            console.error('Error seeding class data:', err);
          }
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleGoogleLogin = async () => {
    const user = await loginWithGoogle();
    const userIsAdmin = isUserAdmin(user.email);
    if (!userIsAdmin) {
      showToast(`Tài khoản ${user.email} ở chế độ xem. Chỉ hoan101062@st.vimaru.edu.vn mới có toàn quyền.`);
    }
  };

  const handleDirectAdminLogin = (email: string) => {
    setAdminOverrideEmail(email);
    sessionStorage.setItem('mtt64dh_admin_override', email);
    showToast(`Đã xác thực quyền Cố vấn học tập (${email})!`);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      setAdminOverrideEmail(null);
      sessionStorage.removeItem('mtt64dh_admin_override');
      showToast('Đã đăng xuất. Bạn đang ở chế độ xem thông tin.');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleSyncToCloud = async () => {
    if (!isAdmin) {
      showToast('Chỉ Cố vấn học tập mới có quyền đồng bộ lên Cloud!');
      return;
    }
    const uid = currentUser?.uid || 'admin-local';
    await saveClassDataToFirestore('MTT64DH', advisorName, students, uid);
    for (const evt of events) {
      await saveEventToFirestore(evt, uid);
    }
    showToast('Đã đồng bộ toàn bộ dữ liệu lên Firebase Firestore thành công!');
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

  // Event handlers (Secured for Admin)
  const handleSaveEvent = async (savedEvent: SummonEvent) => {
    if (!isAdmin) {
      showToast('Bạn không có quyền thực hiện thao tác này. Vui lòng đăng nhập!');
      setIsLoginModalOpen(true);
      return;
    }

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

    // Save to Firestore if signed in
    if (currentUser) {
      try {
        await saveEventToFirestore(savedEvent, currentUser.uid);
      } catch (err) {
        console.error('Error saving event to Firestore:', err);
      }
    }
  };

  const handleSaveAttendance = async (reviewedEvent: SummonEvent) => {
    if (!isAdmin) {
      showToast('Bạn không có quyền điểm danh. Vui lòng đăng nhập!');
      setIsLoginModalOpen(true);
      return;
    }

    const updated = events.map((e) => (e.id === reviewedEvent.id ? reviewedEvent : e));
    setEvents(updated);
    saveStoredEvents(updated);
    setReviewingEvent(null);
    showToast('Đã lưu kết quả soát điểm danh sự kiện!');

    // Save to Firestore if signed in
    if (currentUser) {
      try {
        await saveEventToFirestore(reviewedEvent, currentUser.uid);
      } catch (err) {
        console.error('Error saving attendance to Firestore:', err);
      }
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!isAdmin) {
      showToast('Chỉ Cố vấn học tập mới có quyền xóa sự kiện!');
      return;
    }

    const updated = events.filter((e) => e.id !== id);
    setEvents(updated);
    saveStoredEvents(updated);
    showToast('Đã xóa sự kiện.');

    if (currentUser) {
      try {
        await deleteEventFromFirestore(id);
      } catch (err) {
        console.error('Error deleting event from Firestore:', err);
      }
    }
  };

  const handleUpdateStudents = async (updatedStudents: Student[]) => {
    if (!isAdmin) {
      showToast('Chỉ Cố vấn học tập mới có quyền chỉnh sửa danh sách lớp!');
      return;
    }

    setStudents(updatedStudents);
    saveStoredStudents(updatedStudents);
    showToast('Đã cập nhật danh sách sinh viên lớp MTT64ĐH.');

    if (currentUser) {
      try {
        await saveClassDataToFirestore('MTT64DH', advisorName, updatedStudents, currentUser.uid);
      } catch (err) {
        console.error('Error saving students to Firestore:', err);
      }
    }
  };

  const handleUpdateAdvisorName = async (name: string) => {
    if (!isAdmin) {
      showToast('Chỉ Cố vấn học tập mới có quyền đổi tên!');
      return;
    }

    setAdvisorName(name);
    saveStoredAdvisorName(name);
    showToast('Đã lưu tên Cố vấn học tập.');

    if (currentUser) {
      try {
        await saveClassDataToFirestore('MTT64DH', name, students, currentUser.uid);
      } catch (err) {
        console.error('Error saving advisor name to Firestore:', err);
      }
    }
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
          if (!isAdmin) {
            setIsLoginModalOpen(true);
            return;
          }
          setEditingEvent(null);
          setIsEventModalOpen(true);
        }}
        onOpenDirectory={() => setIsDirectoryOpen(true)}
        onOpenDataModal={() => setIsDataModalOpen(true)}
        studentCount={students.length}
        currentUser={currentUser}
        isAdmin={isAdmin}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentTab === 'events' ? (
          <EventList
            events={events}
            studentsMap={studentsMap}
            onOpenCreate={() => {
              if (!isAdmin) {
                setIsLoginModalOpen(true);
                return;
              }
              setEditingEvent(null);
              setIsEventModalOpen(true);
            }}
            onOpenEdit={(evt) => {
              if (!isAdmin) {
                setIsLoginModalOpen(true);
                return;
              }
              setEditingEvent(evt);
              setIsEventModalOpen(true);
            }}
            onOpenReview={(evt) => setReviewingEvent(evt)}
            onDeleteEvent={handleDeleteEvent}
            isAdmin={isAdmin}
            onOpenLogin={() => setIsLoginModalOpen(true)}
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
          {isAdmin ? (
            <span className="text-emerald-700 font-semibold">
              Đang ở quyền Quản trị tối cao ({activeEmail}) · Toàn quyền tạo sự kiện & điểm danh
            </span>
          ) : (
            <span>
              Chế độ xem thông tin · Đăng nhập email <strong>hoan101062@st.vimaru.edu.vn</strong> để có toàn quyền quản trị
            </span>
          )}
        </p>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-lg shadow-xl text-xs flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onGoogleLogin={handleGoogleLogin}
        onDirectAdminLogin={handleDirectAdminLogin}
        currentEmail={activeEmail}
        isAdmin={isAdmin}
      />

      {/* Create / Edit Event Modal (Admin Only) */}
      <EventFormModal
        isOpen={isEventModalOpen && isAdmin}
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
        isAdmin={isAdmin}
      />

      {/* Class Directory Modal */}
      <StudentDirectoryModal
        isOpen={isDirectoryOpen}
        onClose={() => setIsDirectoryOpen(false)}
        students={students}
        onUpdateStudents={handleUpdateStudents}
        events={events}
        isAdmin={isAdmin}
      />

      {/* Data Management / Backup Modal */}
      <DataManagementModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        advisorName={advisorName}
        onUpdateAdvisorName={handleUpdateAdvisorName}
        onReloadAllData={handleReloadAllData}
        currentUser={currentUser}
        isAdmin={isAdmin}
        onLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        onSyncToCloud={handleSyncToCloud}
      />
    </div>
  );
}
