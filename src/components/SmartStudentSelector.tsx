import React, { useState, useMemo } from 'react';
import { Student, StudentStats } from '../types';
import { Search, CheckSquare, Square, Shuffle, TrendingUp, Users } from 'lucide-react';

interface Props {
  students: Student[];
  selectedCodes: string[];
  onChange: (codes: string[]) => void;
  statsMap?: Map<string, StudentStats>;
}

export const SmartStudentSelector: React.FC<Props> = ({
  students,
  selectedCodes,
  onChange,
  statsMap,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [randomCount, setRandomCount] = useState<number>(10);
  const [showOnlySelected, setShowOnlySelected] = useState(false);

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentCode.includes(searchTerm) ||
        s.stt.toString() === searchTerm.trim();
      if (!matchSearch) return false;
      if (showOnlySelected) return selectedCodes.includes(s.studentCode);
      return true;
    });
  }, [students, searchTerm, showOnlySelected, selectedCodes]);

  const toggleStudent = (code: string) => {
    if (selectedCodes.includes(code)) {
      onChange(selectedCodes.filter((c) => c !== code));
    } else {
      onChange([...selectedCodes, code]);
    }
  };

  const selectAll = () => {
    onChange(students.map((s) => s.studentCode));
  };

  const deselectAll = () => {
    onChange([]);
  };

  // Smart feature: prioritize students who have attended the least number of events
  // This ensures fair rotation among 37 students
  const selectLeastAttended = (count: number) => {
    const sorted = [...students].sort((a, b) => {
      const countA = statsMap?.get(a.studentCode)?.totalSummoned || 0;
      const countB = statsMap?.get(b.studentCode)?.totalSummoned || 0;
      return countA - countB;
    });
    const picked = sorted.slice(0, Math.min(count, students.length)).map((s) => s.studentCode);
    onChange(picked);
  };

  // Random selection of N students
  const selectRandom = (count: number) => {
    const shuffled = [...students].sort(() => 0.5 - Math.random());
    const picked = shuffled.slice(0, Math.min(count, students.length)).map((s) => s.studentCode);
    onChange(picked);
  };

  // Select by batches (Tổ 1: 1-12, Tổ 2: 13-25, Tổ 3: 26-37)
  const selectGroup = (startStt: number, endStt: number) => {
    const groupCodes = students
      .filter((s) => s.stt >= startStt && s.stt <= endStt)
      .map((s) => s.studentCode);
    const set = new Set([...selectedCodes, ...groupCodes]);
    onChange(Array.from(set));
  };

  return (
    <div className="border border-slate-200 rounded-lg bg-white overflow-hidden">
      {/* Top Controls Toolbar */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-slate-800">
              Đã chọn: <span className="font-mono text-indigo-700 font-bold">{selectedCodes.length}</span> / {students.length} sinh viên
            </span>
            <span className="text-xs text-slate-400">·</span>
            <button
              type="button"
              onClick={() => setShowOnlySelected(!showOnlySelected)}
              className={`text-xs px-2 py-0.5 rounded transition-colors ${
                showOnlySelected
                  ? 'bg-indigo-100 text-indigo-800 font-medium'
                  : 'text-slate-600 hover:text-slate-900 underline'
              }`}
            >
              {showOnlySelected ? 'Hiển thị tất cả' : 'Chỉ xem SV đã chọn'}
            </button>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={selectAll}
              className="text-xs font-medium px-2.5 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-700"
            >
              Chọn tất cả (37)
            </button>
            <button
              type="button"
              onClick={deselectAll}
              className="text-xs font-medium px-2.5 py-1 bg-white border border-slate-300 rounded hover:bg-slate-100 text-slate-700"
            >
              Bỏ chọn
            </button>
          </div>
        </div>

        {/* Smart Selector Presets */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-200 text-xs">
          <span className="text-slate-500 font-medium flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-indigo-600" /> Chọn nhanh:
          </span>

          <div className="flex items-center gap-1 bg-white border border-slate-200 rounded px-1.5 py-0.5">
            <input
              type="number"
              min={1}
              max={students.length}
              value={randomCount}
              onChange={(e) => setRandomCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-12 text-center text-xs font-mono border-0 focus:ring-0 p-0 text-slate-800"
            />
            <span className="text-slate-400">SV:</span>
            <button
              type="button"
              onClick={() => selectLeastAttended(randomCount)}
              title="Ưu tiên chọn các bạn có số lần được triệu tập ít nhất để luân phiên công bằng"
              className="text-indigo-600 hover:text-indigo-800 font-medium pl-1 hover:underline flex items-center gap-0.5"
            >
              Ít tham gia nhất
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => selectRandom(randomCount)}
              className="text-slate-600 hover:text-slate-900 font-medium hover:underline flex items-center gap-0.5"
            >
              <Shuffle className="w-3 h-3" /> Ngẫu nhiên
            </button>
          </div>

          <div className="flex items-center gap-1 text-slate-500">
            <span>Theo tổ:</span>
            <button
              type="button"
              onClick={() => selectGroup(1, 12)}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
            >
              Tổ 1 (1-12)
            </button>
            <button
              type="button"
              onClick={() => selectGroup(13, 25)}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
            >
              Tổ 2 (13-25)
            </button>
            <button
              type="button"
              onClick={() => selectGroup(26, 37)}
              className="px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 rounded text-slate-700"
            >
              Tổ 3 (26-37)
            </button>
          </div>
        </div>

        {/* Search input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm theo Tên hoặc Mã sinh viên (1010xx)..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>
      </div>

      {/* Student List View */}
      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
        {filteredStudents.length === 0 ? (
          <div className="p-4 text-center text-xs text-slate-500">
            Không tìm thấy sinh viên phù hợp
          </div>
        ) : (
          filteredStudents.map((s) => {
            const isSelected = selectedCodes.includes(s.studentCode);
            const stats = statsMap?.get(s.studentCode);
            const totalSummoned = stats?.totalSummoned ?? 0;
            const attended = stats?.attended ?? 0;

            return (
              <div
                key={s.studentCode}
                onClick={() => toggleStudent(s.studentCode)}
                className={`flex items-center justify-between px-3 py-2 text-xs cursor-pointer transition-colors ${
                  isSelected ? 'bg-indigo-50/70 hover:bg-indigo-50' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    className="text-slate-400 hover:text-indigo-600 focus:outline-none"
                  >
                    {isSelected ? (
                      <CheckSquare className="w-4 h-4 text-indigo-600" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-300" />
                    )}
                  </button>

                  <span className="font-mono text-slate-400 w-5 text-right">{s.stt}.</span>
                  <span className="font-mono font-medium text-slate-700 w-16">{s.studentCode}</span>
                  <span className={`font-semibold ${isSelected ? 'text-indigo-950' : 'text-slate-900'}`}>
                    {s.fullName}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-slate-500">
                  <span className="hidden sm:inline font-mono text-slate-400">Lớp MTT64ĐH</span>
                  {statsMap && (
                    <span className="font-mono text-xs" title="Số sự kiện đã tham dự / tổng được triệu tập">
                      Đã đi: <strong className="text-slate-700">{attended}</strong>/{totalSummoned} lần
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
