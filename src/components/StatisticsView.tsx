import React, { useState, useMemo } from 'react';
import { Student, SummonEvent, StudentStats } from '../types';
import { Calendar, Download, Printer, Search, ArrowUpDown, Award, AlertCircle, FileSpreadsheet, Eye, ChevronRight } from 'lucide-react';
import { exportStatsToExcel } from '../utils/excelExport';
import { exportElementToPdf } from '../utils/pdfExport';
import { PdfReportTemplate } from './PdfReportTemplate';
import { StudentHistoryModal } from './StudentHistoryModal';

interface Props {
  students: Student[];
  events: SummonEvent[];
  advisorName: string;
}

export const StatisticsView: React.FC<Props> = ({
  students,
  events,
  advisorName,
}) => {
  // Preset or custom date ranges
  const [dateRangeType, setDateRangeType] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortField, setSortField] = useState<'stt' | 'fullName' | 'totalSummoned' | 'attended' | 'attendanceRate'>('stt');
  const [sortAsc, setSortAsc] = useState<boolean>(true);
  const [selectedStudentForHistory, setSelectedStudentForHistory] = useState<Student | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState<boolean>(false);

  // Set date ranges according to presets
  const handlePresetChange = (type: string) => {
    setDateRangeType(type);
    const now = new Date();
    const currentYear = now.getFullYear();

    if (type === 'all') {
      setStartDate('');
      setEndDate('');
    } else if (type === 'month') {
      const firstDay = new Date(currentYear, now.getMonth(), 1).toISOString().slice(0, 10);
      const lastDay = new Date(currentYear, now.getMonth() + 1, 0).toISOString().slice(0, 10);
      setStartDate(firstDay);
      setEndDate(lastDay);
    } else if (type === 'semester1') {
      // Semester 1: Sept 1 to Jan 31
      setStartDate(`${currentYear}-09-01`);
      setEndDate(`${currentYear + 1}-01-31`);
    } else if (type === 'semester2') {
      // Semester 2: Feb 1 to June 30
      setStartDate(`${currentYear}-02-01`);
      setEndDate(`${currentYear}-06-30`);
    } else if (type === 'last30') {
      const prior30 = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      setStartDate(prior30);
      setEndDate(now.toISOString().slice(0, 10));
    }
  };

  // Filter events within date range
  const filteredEvents = useMemo(() => {
    return events.filter((e) => {
      if (startDate && e.date < startDate) return false;
      if (endDate && e.date > endDate) return false;
      return true;
    });
  }, [events, startDate, endDate]);

  // Compute student stats within filtered events
  const stats: StudentStats[] = useMemo(() => {
    return students.map((student) => {
      let totalSummoned = 0;
      let attended = 0;
      let absentExcused = 0;
      let absentUnexcused = 0;
      let late = 0;

      filteredEvents.forEach((evt) => {
        const participant = evt.participants.find((p) => p.studentCode === student.studentCode);
        if (participant) {
          totalSummoned++;
          if (participant.status === 'present') attended++;
          else if (participant.status === 'late') {
            late++;
            attended++; // late counts towards presence
          } else if (participant.status === 'absent_excused') absentExcused++;
          else if (participant.status === 'absent_unexcused') absentUnexcused++;
        }
      });

      const attendanceRate = totalSummoned > 0 ? Math.round((attended / totalSummoned) * 100) : 0;

      return {
        student,
        totalSummoned,
        attended,
        absentExcused,
        absentUnexcused,
        late,
        attendanceRate,
      };
    });
  }, [students, filteredEvents]);

  // Overall KPIs
  const totalSummonedAll = stats.reduce((acc, curr) => acc + curr.totalSummoned, 0);
  const totalAttendedAll = stats.reduce((acc, curr) => acc + curr.attended, 0);
  const totalExcusedAll = stats.reduce((acc, curr) => acc + curr.absentExcused, 0);
  const totalUnexcusedAll = stats.reduce((acc, curr) => acc + curr.absentUnexcused, 0);
  const overallRate = totalSummonedAll > 0 ? Math.round((totalAttendedAll / totalSummonedAll) * 100) : 0;

  // Sorted and searched stats
  const sortedStats = useMemo(() => {
    return [...stats]
      .filter((s) => {
        const matchName = s.student.fullName.toLowerCase().includes(searchTerm.toLowerCase());
        const matchCode = s.student.studentCode.includes(searchTerm);
        return matchName || matchCode;
      })
      .sort((a, b) => {
        let valA: any = a.student.stt;
        let valB: any = b.student.stt;

        if (sortField === 'fullName') {
          valA = a.student.fullName;
          valB = b.student.fullName;
        } else if (sortField === 'totalSummoned') {
          valA = a.totalSummoned;
          valB = b.totalSummoned;
        } else if (sortField === 'attended') {
          valA = a.attended;
          valB = b.attended;
        } else if (sortField === 'attendanceRate') {
          valA = a.attendanceRate;
          valB = b.attendanceRate;
        }

        if (valA < valB) return sortAsc ? -1 : 1;
        if (valA > valB) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [stats, searchTerm, sortField, sortAsc]);

  const toggleSort = (field: 'stt' | 'fullName' | 'totalSummoned' | 'attended' | 'attendanceRate') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false); // default descending for metrics
    }
  };

  const getDateRangeLabel = () => {
    if (dateRangeType === 'all') return 'Toàn bộ thời gian';
    if (dateRangeType === 'month') return 'Tháng hiện tại';
    if (dateRangeType === 'semester1') return 'Học kỳ 1';
    if (dateRangeType === 'semester2') return 'Học kỳ 2';
    if (dateRangeType === 'last30') return '30 ngày gần đây';
    if (startDate && endDate) return `Từ ${startDate} đến ${endDate}`;
    return 'Tùy chỉnh';
  };

  const handleExportPdf = async () => {
    try {
      setIsExportingPdf(true);
      const fileName = `BaoCao_TongKet_TrieuTap_MTT64DH_${new Date().toISOString().slice(0, 10)}.pdf`;
      await exportElementToPdf('pdf-report-container', fileName);
    } catch (err) {
      console.error('Error generating PDF:', err);
      window.print(); // fallback
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Date Filter */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Thống Kê Tham Gia Triệu Tập & Điểm Danh Sinh Viên
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Lớp MTT64ĐH (37 sinh viên) · Bộ lọc khoảng thời gian và xuất báo cáo PDF / Excel
            </p>
          </div>

          {/* Export Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportStatsToExcel(stats, filteredEvents.length, getDateRangeLabel())}
              className="px-3.5 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg flex items-center gap-1.5 transition-colors"
              title="Xuất bảng số liệu thống kê ra file Excel"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Xuất Excel
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={isExportingPdf}
              className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
              title="Tải báo cáo tổng kết chuẩn A4 định dạng PDF"
            >
              <Download className="w-4 h-4" />
              {isExportingPdf ? 'Đang tạo PDF...' : 'Xuất Báo Cáo PDF'}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg flex items-center gap-1 transition-colors"
              title="In trực tiếp trang báo cáo"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              In
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-indigo-600" /> Khoảng thời gian:
            </span>
            <button
              type="button"
              onClick={() => handlePresetChange('all')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRangeType === 'all'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tất cả ({events.length} sự kiện)
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('month')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRangeType === 'month'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tháng này
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('last30')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRangeType === 'last30'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              30 ngày gần đây
            </button>
            <button
              type="button"
              onClick={() => handlePresetChange('semester1')}
              className={`px-2.5 py-1 rounded-md transition-colors ${
                dateRangeType === 'semester1'
                  ? 'bg-slate-900 text-white font-medium'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Học kỳ 1
            </button>
          </div>

          {/* Custom Date Pickers */}
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Từ:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setDateRangeType('custom');
              }}
              className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-mono"
            />
            <span className="text-slate-500">Đến:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setDateRangeType('custom');
              }}
              className="px-2 py-1 bg-white border border-slate-300 rounded text-xs font-mono"
            />
          </div>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500 block">Số sự kiện tổ chức</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-slate-900">{filteredEvents.length}</span>
            <span className="text-xs text-slate-400">sự kiện</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Trong kỳ: {getDateRangeLabel()}</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-slate-500 block">Tổng lượt sinh viên triệu tập</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-indigo-700">{totalSummonedAll}</span>
            <span className="text-xs text-slate-400">lượt SV</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Quy mô lớp: 37 sinh viên</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-emerald-700 block">Lượt có mặt thực tế</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-emerald-600">{totalAttendedAll}</span>
            <span className="text-xs text-emerald-700 font-semibold font-mono">({overallRate}%)</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">Bao gồm cả SV đi muộn</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs font-medium text-rose-700 block">Lượt vắng mặt</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono text-rose-600">{totalExcusedAll + totalUnexcusedAll}</span>
            <span className="text-xs text-slate-400">lượt</span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Có phép: {totalExcusedAll} · Không phép: {totalUnexcusedAll}
          </span>
        </div>
      </div>

      {/* Events In Period Summary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">
            Danh Sách Sự Kiện Trong Khoảng Thời Gian ({filteredEvents.length})
          </h3>
          <span className="text-xs text-slate-500">{getDateRangeLabel()}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-600 font-semibold">
              <tr>
                <th className="py-2.5 px-4 w-10 text-center">STT</th>
                <th className="py-2.5 px-4">Tên sự kiện</th>
                <th className="py-2.5 px-4 w-28 text-center">Ngày</th>
                <th className="py-2.5 px-4">Địa điểm</th>
                <th className="py-2.5 px-4 w-24 text-center">Triệu tập</th>
                <th className="py-2.5 px-4 w-24 text-center">Có mặt</th>
                <th className="py-2.5 px-4 w-24 text-center">Tỉ lệ</th>
                <th className="py-2.5 px-4 w-28 text-center">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-6 text-center text-slate-400">
                    Không có sự kiện nào trong khoảng thời gian này
                  </td>
                </tr>
              ) : (
                filteredEvents.map((e, idx) => {
                  const attended = e.participants.filter(
                    (p) => p.status === 'present' || p.status === 'late'
                  ).length;
                  const rate =
                    e.participants.length > 0
                      ? Math.round((attended / e.participants.length) * 100)
                      : 0;

                  return (
                    <tr key={e.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{e.title}</td>
                      <td className="py-2.5 px-4 text-center font-mono text-slate-600">{e.date}</td>
                      <td className="py-2.5 px-4 text-slate-600">{e.location}</td>
                      <td className="py-2.5 px-4 text-center font-mono font-medium">{e.participants.length} SV</td>
                      <td className="py-2.5 px-4 text-center font-mono font-bold text-emerald-700">
                        {attended} SV
                      </td>
                      <td className="py-2.5 px-4 text-center font-mono font-bold">{rate}%</td>
                      <td className="py-2.5 px-4 text-center">
                        {e.status === 'completed' ? (
                          <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                            Đã soát
                          </span>
                        ) : (
                          <span className="text-[11px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-medium">
                            Sắp tới
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full 37 Student Attendance Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Bảng Thống Kê Chi Tiết Từng Sinh Viên (MTT64ĐH - 37 Sinh Viên)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Bấm vào tên sinh viên để xem lịch sử tất cả các sự kiện đã tham gia
            </p>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Tìm theo Tên hoặc MSV..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-600 w-60"
            />
          </div>
        </div>

        <div className="overflow-x-auto max-h-[60vh]">
          <table className="w-full text-left text-xs divide-y divide-slate-200">
            <thead className="bg-slate-50 text-slate-600 font-semibold sticky top-0 z-10 border-b border-slate-200">
              <tr>
                <th
                  onClick={() => toggleSort('stt')}
                  className="py-2.5 px-3 w-12 text-center cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center justify-center gap-1">
                    STT <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 w-20 font-mono">MSV</th>
                <th
                  onClick={() => toggleSort('fullName')}
                  className="py-2.5 px-3 min-w-[150px] cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center gap-1">
                    Họ và Tên <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 w-16 text-slate-400">Lớp</th>
                <th
                  onClick={() => toggleSort('totalSummoned')}
                  className="py-2.5 px-3 w-24 text-center cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center justify-center gap-1">
                    Triệu tập <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => toggleSort('attended')}
                  className="py-2.5 px-3 w-20 text-center cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center justify-center gap-1">
                    Có mặt <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 w-20 text-center text-amber-700">Có phép</th>
                <th className="py-2.5 px-3 w-20 text-center text-rose-700">K.phép</th>
                <th
                  onClick={() => toggleSort('attendanceRate')}
                  className="py-2.5 px-3 w-24 text-center cursor-pointer hover:bg-slate-100"
                >
                  <div className="flex items-center justify-center gap-1">
                    Tỉ lệ (%) <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="py-2.5 px-3 w-28 text-center">Đánh giá</th>
                <th className="py-2.5 px-3 w-20 text-center">Chi tiết</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sortedStats.map((item) => {
                let evalText = 'Tốt';
                let evalBadge = 'text-emerald-700 bg-emerald-50 border border-emerald-200';

                if (item.totalSummoned === 0) {
                  evalText = 'Chưa triệu tập';
                  evalBadge = 'text-slate-500 bg-slate-100 border border-slate-200';
                } else if (item.attendanceRate >= 80) {
                  evalText = 'Tích cực';
                  evalBadge = 'text-emerald-700 bg-emerald-50 border border-emerald-200 font-semibold';
                } else if (item.attendanceRate >= 60) {
                  evalText = 'Đạt yêu cầu';
                  evalBadge = 'text-blue-700 bg-blue-50 border border-blue-200';
                } else {
                  evalText = 'Cần nhắc nhở';
                  evalBadge = 'text-rose-700 bg-rose-50 border border-rose-200 font-semibold';
                }

                return (
                  <tr
                    key={item.student.studentCode}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-2 px-3 text-center font-mono text-slate-400">{item.student.stt}</td>
                    <td className="py-2 px-3 font-mono font-medium text-slate-700">
                      {item.student.studentCode}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentForHistory(item.student)}
                        className="hover:text-indigo-600 hover:underline text-left"
                      >
                        {item.student.fullName}
                      </button>
                    </td>
                    <td className="py-2 px-3 font-mono text-slate-400">MTT64ĐH</td>
                    <td className="py-2 px-3 text-center font-mono font-medium text-slate-800">
                      {item.totalSummoned}
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold text-emerald-700">
                      {item.attended}
                    </td>
                    <td className="py-2 px-3 text-center font-mono text-amber-700">
                      {item.absentExcused}
                    </td>
                    <td className="py-2 px-3 text-center font-mono text-rose-700">
                      {item.absentUnexcused}
                    </td>
                    <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">
                      {item.attendanceRate}%
                    </td>
                    <td className="py-2 px-3 text-center">
                      <span className={`text-[11px] px-2 py-0.5 rounded ${evalBadge}`}>
                        {evalText}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedStudentForHistory(item.student)}
                        className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="Xem lịch sử chi tiết"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hidden container for PDF capture & printing */}
      <div className="hidden">
        <PdfReportTemplate
          stats={stats}
          events={filteredEvents}
          startDate={startDate}
          endDate={endDate}
          dateRangeLabel={getDateRangeLabel()}
          advisorName={advisorName}
        />
      </div>

      {/* Student History Modal */}
      <StudentHistoryModal
        isOpen={!!selectedStudentForHistory}
        onClose={() => setSelectedStudentForHistory(null)}
        student={selectedStudentForHistory}
        events={events}
      />
    </div>
  );
};
