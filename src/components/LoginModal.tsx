import React, { useState } from 'react';
import { X, Lock, ShieldCheck, LogIn, AlertCircle } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onGoogleLogin: () => Promise<void>;
  currentEmail?: string | null;
  isAdmin: boolean;
}

export const LoginModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onGoogleLogin,
  currentEmail,
}) => {
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSubmit = async () => {
    try {
      setIsLoading(true);
      setErrorMsg('');
      await onGoogleLogin();
      onClose();
    } catch (err) {
      setErrorMsg('Đăng nhập Google không thành công hoặc cửa sổ đã bị đóng.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full border border-slate-200 overflow-hidden my-6">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Đăng Nhập Cố Vấn Học Tập</h2>
              <p className="text-xs text-slate-500">Lớp MTT64ĐH · Xác thực Google</p>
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

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-3 text-amber-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-700" /> Quy định phân quyền:
            </p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-800">
              <li><strong>Chưa đăng nhập:</strong> Chỉ xem thông tin sự kiện, danh sách, xuất Excel/PDF.</li>
              <li>
                <strong>Toàn quyền quản trị:</strong> Dành cho Cố vấn học tập đăng nhập bằng tài khoản Google:{' '}
                <span className="font-mono font-bold text-indigo-900">trungkienkdt@gmail.com</span> hoặc{' '}
                <span className="font-mono font-bold text-indigo-900">hoan101062@st.vimaru.edu.vn</span>.
              </li>
            </ul>
          </div>

          {/* Google Login Button */}
          <div className="space-y-2 pt-2">
            <button
              type="button"
              onClick={handleGoogleSubmit}
              disabled={isLoading}
              className="w-full py-3 px-4 bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-300 rounded-xl flex items-center justify-center gap-2.5 shadow-sm transition-colors"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span className="text-sm">{isLoading ? 'Đang kết nối...' : 'Đăng nhập tài khoản Google'}</span>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-between items-center text-xs text-slate-500">
          <span>{currentEmail ? `Đang đăng nhập: ${currentEmail}` : 'Hiện tại: Khách (Chỉ xem)'}</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
