import React, { useState } from 'react';
import { X, Download, Upload, RefreshCw, User as UserIcon, CheckCircle2, Cloud, CloudCheck, LogIn, LogOut } from 'lucide-react';
import { exportBackupJSON, importBackupJSON, resetAllDataToDefault } from '../utils/storage';
import { User } from '../firebase/config';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  advisorName: string;
  onUpdateAdvisorName: (name: string) => void;
  onReloadAllData: () => void;
  currentUser: User | null;
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onSyncToCloud: () => Promise<void>;
}

export const DataManagementModal: React.FC<Props> = ({
  isOpen,
  onClose,
  advisorName,
  onUpdateAdvisorName,
  onReloadAllData,
  currentUser,
  isAdmin,
  onLogin,
  onLogout,
  onSyncToCloud,
}) => {
  const [nameInput, setNameInput] = useState(advisorName);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  if (!isOpen) return null;

  const handleSaveAdvisor = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    onUpdateAdvisorName(nameInput.trim());
    setSuccessMsg('Đã lưu tên Cố vấn học tập!');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await importBackupJSON(file);
      onReloadAllData();
      setSuccessMsg('Đã nhập dữ liệu sao lưu thành công!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Tệp tin không đúng định dạng JSON sao lưu!');
      setTimeout(() => setErrorMsg(''), 4000);
    }
  };

  const handleReset = () => {
    if (confirm('Khôi phục toàn bộ danh sách 37 sinh viên và dữ liệu sự kiện mẫu ban đầu?')) {
      resetAllDataToDefault();
      onReloadAllData();
      setSuccessMsg('Đã khôi phục dữ liệu gốc!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Quản Lý Dữ Liệu & Cố Vấn Học Tập</h2>
            <p className="text-xs text-slate-500 mt-0.5">Lớp MTT64ĐH · Sao lưu dữ liệu & đồng bộ máy tính</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 text-xs">
          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg">
              {errorMsg}
            </div>
          )}

          {/* Firebase Cloud Sync Section */}
          <div className="p-3.5 bg-indigo-50/60 rounded-xl border border-indigo-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Cloud className="w-4 h-4 text-indigo-600" />
                <span className="font-bold text-slate-900">Đồng Bộ Đám Mây Firebase (Firestore)</span>
              </div>
              {currentUser ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded">
                  <CloudCheck className="w-3.5 h-3.5" /> Đã kết nối
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">Chưa đăng nhập</span>
              )}
            </div>

            <p className="text-slate-600 text-[11px]">
              Dữ liệu được lưu trữ an toàn trên Google Firebase Firestore (gói Spark miễn phí). Tự động đồng bộ thời gian thực giữa điện thoại và máy tính của cố vấn học tập.
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {currentUser ? (
                <>
                  <button
                    type="button"
                    disabled={isSyncing}
                    onClick={async () => {
                      try {
                        setIsSyncing(true);
                        await onSyncToCloud();
                        setSuccessMsg('Đã đồng bộ toàn bộ dữ liệu lên Firebase Cloud thành công!');
                        setTimeout(() => setSuccessMsg(''), 4000);
                      } catch (err) {
                        setErrorMsg('Lỗi khi đồng bộ lên Cloud');
                      } finally {
                        setIsSyncing(false);
                      }
                    }}
                    className="px-3 py-1.5 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {isSyncing ? 'Đang đồng bộ...' : 'Tải dữ liệu lên Cloud'}
                  </button>

                  <button
                    type="button"
                    onClick={onLogout}
                    className="px-2.5 py-1.5 font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg transition-colors"
                  >
                    Đăng xuất ({currentUser.email?.slice(0, 15)}...)
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onLogin}
                  className="px-3.5 py-1.5 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  <LogIn className="w-3.5 h-3.5" /> Đăng nhập Google để đồng bộ Cloud
                </button>
              )}
            </div>
          </div>

          {/* Advisor Name Setting */}
          <form onSubmit={handleSaveAdvisor} className="space-y-2">
            <label className="block font-semibold text-slate-700 flex items-center gap-1.5">
              <UserIcon className="w-4 h-4 text-indigo-600" /> Tên Cố vấn học tập (Hiển thị trên file Excel & PDF):
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                disabled={!isAdmin}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="VD: Thầy/Cô Nguyễn Văn A..."
                className={`flex-1 px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600 ${
                  !isAdmin ? 'bg-slate-100 text-slate-500 cursor-not-allowed' : ''
                }`}
              />
              {isAdmin && (
                <button
                  type="submit"
                  className="px-3.5 py-1.5 font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                >
                  Lưu tên
                </button>
              )}
            </div>
            {!isAdmin && (
              <p className="text-[11px] text-slate-400 italic">
                * Chỉ tài khoản Cố vấn (hoan101062@st.vimaru.edu.vn) mới có thể sửa tên cố vấn.
              </p>
            )}
          </form>

          {/* Backup / Export */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <h3 className="font-semibold text-slate-800">Sao lưu & Chuyển đổi dữ liệu:</h3>
            <p className="text-slate-500">
              Bạn có thể tải toàn bộ dữ liệu sự kiện và danh sách sinh viên về máy để cất giữ hoặc chuyển sang máy tính khác khi chạy trên GitHub.
            </p>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={exportBackupJSON}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-4 h-4 text-slate-600" /> Tải tệp sao lưu (.json)
              </button>

              {isAdmin && (
                <label className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors">
                  <Upload className="w-4 h-4 text-slate-600" /> Nhập tệp sao lưu (.json)
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileImport}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Reset to Default */}
          {isAdmin && (
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <h3 className="font-semibold text-slate-800">Khôi phục danh sách gốc 37 sinh viên:</h3>
              <p className="text-slate-500">
                Đặt lại danh sách 37 sinh viên nhóm MTT64ĐH từ tài liệu PDF và nạp các sự kiện mẫu.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg flex items-center gap-1.5 transition-colors"
              >
                <RefreshCw className="w-4 h-4" /> Khôi phục dữ liệu ban đầu
              </button>
            </div>
          )}
        </div>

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
