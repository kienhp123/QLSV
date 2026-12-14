import React from 'react';
import { StudentStats, SummonEvent } from '../types';

interface Props {
  stats: StudentStats[];
  events: SummonEvent[];
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  advisorName: string;
}

export const PdfReportTemplate: React.FC<Props> = ({
  stats,
  events,
  startDate,
  endDate,
  dateRangeLabel,
  advisorName,
}) => {
  const totalEvents = events.length;
  const totalSummoned = stats.reduce((acc, curr) => acc + curr.totalSummoned, 0);
  const totalAttended = stats.reduce((acc, curr) => acc + curr.attended, 0);
  const totalExcused = stats.reduce((acc, curr) => acc + curr.absentExcused, 0);
  const totalUnexcused = stats.reduce((acc, curr) => acc + curr.absentUnexcused, 0);
  const avgRate = totalSummoned > 0 ? Math.round((totalAttended / totalSummoned) * 100) : 0;

  const today = new Date();
  const dateStr = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;

  return (
    <div
      id="pdf-report-container"
      className="bg-white p-8 max-w-[900px] mx-auto text-slate-900 font-sans"
      style={{ minHeight: '1100px' }}
    >
      {/* Official Academic Header */}
      <div className="flex justify-between items-start border-b pb-4 mb-6 text-xs">
        <div className="text-center font-semibold uppercase tracking-tight">
          <p className="text-slate-700">TRƯỜNG ĐẠI HỌC KỸ THUẬT</p>
          <p className="font-bold text-slate-900">KHOA CÔNG NGHỆ THÔNG TIN</p>
          <p className="text-indigo-800 font-bold mt-1">LỚP: MTT64ĐH</p>
        </div>

        <div className="text-center">
          <p className="font-bold uppercase tracking-wide text-slate-900">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </p>
          <p className="font-semibold text-slate-800">Độc lập - Tự do - Hạnh phúc</p>
          <div className="w-24 h-0.5 bg-slate-800 mx-auto mt-1"></div>
        </div>
      </div>

      {/* Title */}
      <div className="text-center mb-6">
        <h1 className="text-xl font-bold uppercase text-slate-900 tracking-tight">
          BÁO CÁO TỔNG KẾT TÌNH HÌNH THAM GIA TRIỆU TẬP SINH VIÊN
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Khoảng thời gian: <span className="font-semibold text-slate-800">{dateRangeLabel}</span>
          {startDate && endDate && ` (từ ${startDate} đến ${endDate})`}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">
          Lớp: <strong>MTT64ĐH</strong> · Tổng số sinh viên: <strong>{stats.length}</strong> · Cố vấn học tập: <strong>{advisorName}</strong>
        </p>
      </div>

      {/* Executive Summary Metrics */}
      <div className="mb-6 p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs">
        <h2 className="font-bold text-slate-800 uppercase tracking-wide mb-2 text-[11px]">
          I. TỔNG HỢP SỐ LIỆU TRONG KỲ BÁO CÁO
        </h2>
        <div className="grid grid-cols-4 gap-3 text-center">
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="block text-slate-500">Tổng số sự kiện</span>
            <span className="font-mono text-base font-bold text-slate-900">{totalEvents}</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="block text-slate-500">Tổng lượt triệu tập</span>
            <span className="font-mono text-base font-bold text-slate-900">{totalSummoned} lượt</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="block text-slate-500">Lượt có mặt thực tế</span>
            <span className="font-mono text-base font-bold text-emerald-700">{totalAttended} lượt</span>
          </div>
          <div className="p-2 bg-white rounded border border-slate-200">
            <span className="block text-slate-500">Tỉ lệ tham gia</span>
            <span className="font-mono text-base font-bold text-indigo-700">{avgRate}%</span>
          </div>
        </div>
        <p className="text-slate-600 mt-2 text-[11px] italic">
          * Ghi chú: Vắng có phép: {totalExcused} lượt · Vắng không phép: {totalUnexcused} lượt.
        </p>
      </div>

      {/* Events List Breakdown */}
      <div className="mb-6 text-xs">
        <h2 className="font-bold text-slate-800 uppercase tracking-wide mb-2 text-[11px]">
          II. DANH SÁCH CÁC SỰ KIỆN ĐÃ TRIỆU TẬP
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-[11px]">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-300 p-1.5 text-center w-8">STT</th>
              <th className="border border-slate-300 p-1.5 text-left">Tên sự kiện</th>
              <th className="border border-slate-300 p-1.5 text-center w-24">Ngày diễn ra</th>
              <th className="border border-slate-300 p-1.5 text-left">Địa điểm</th>
              <th className="border border-slate-300 p-1.5 text-center w-16">Triệu tập</th>
              <th className="border border-slate-300 p-1.5 text-center w-16">Có mặt</th>
              <th className="border border-slate-300 p-1.5 text-center w-16">Tỉ lệ</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={7} className="border border-slate-300 p-3 text-center text-slate-400">
                  Không có sự kiện nào trong khoảng thời gian đã chọn
                </td>
              </tr>
            ) : (
              events.map((evt, idx) => {
                const attended = evt.participants.filter(
                  (p) => p.status === 'present' || p.status === 'late'
                ).length;
                const rate =
                  evt.participants.length > 0
                    ? Math.round((attended / evt.participants.length) * 100)
                    : 0;

                return (
                  <tr key={evt.id} className="hover:bg-slate-50">
                    <td className="border border-slate-300 p-1 text-center font-mono">{idx + 1}</td>
                    <td className="border border-slate-300 p-1 font-semibold">{evt.title}</td>
                    <td className="border border-slate-300 p-1 text-center font-mono">{evt.date}</td>
                    <td className="border border-slate-300 p-1">{evt.location}</td>
                    <td className="border border-slate-300 p-1 text-center font-mono">
                      {evt.participants.length}
                    </td>
                    <td className="border border-slate-300 p-1 text-center font-mono font-semibold text-emerald-700">
                      {attended}
                    </td>
                    <td className="border border-slate-300 p-1 text-center font-mono">{rate}%</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Student Roster Statistics */}
      <div className="mb-8 text-xs">
        <h2 className="font-bold text-slate-800 uppercase tracking-wide mb-2 text-[11px]">
          III. CHI TIẾT THAM GIA CỦA TỪNG SINH VIÊN (LỚP MTT64ĐH - 37 SINH VIÊN)
        </h2>
        <table className="w-full border-collapse border border-slate-300 text-[10.5px]">
          <thead className="bg-slate-100">
            <tr>
              <th className="border border-slate-300 p-1 text-center w-8">STT</th>
              <th className="border border-slate-300 p-1 text-center w-16">MSV</th>
              <th className="border border-slate-300 p-1 text-left min-w-[120px]">Họ và Tên</th>
              <th className="border border-slate-300 p-1 text-center w-14">Triệu tập</th>
              <th className="border border-slate-300 p-1 text-center w-14">Có mặt</th>
              <th className="border border-slate-300 p-1 text-center w-14">Có phép</th>
              <th className="border border-slate-300 p-1 text-center w-14">K.phép</th>
              <th className="border border-slate-300 p-1 text-center w-16">Tỉ lệ</th>
              <th className="border border-slate-300 p-1 text-center w-24">Đánh giá</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((s) => {
              let evalText = 'Tốt';
              let evalColor = 'text-emerald-700';

              if (s.totalSummoned === 0) {
                evalText = 'Chưa triệu tập';
                evalColor = 'text-slate-400';
              } else if (s.attendanceRate >= 80) {
                evalText = 'Tích cực';
                evalColor = 'text-emerald-700 font-semibold';
              } else if (s.attendanceRate >= 60) {
                evalText = 'Đạt yêu cầu';
                evalColor = 'text-blue-700';
              } else {
                evalText = 'Cần nhắc nhở';
                evalColor = 'text-rose-700 font-semibold';
              }

              return (
                <tr key={s.student.studentCode} className="hover:bg-slate-50">
                  <td className="border border-slate-300 p-1 text-center font-mono">{s.student.stt}</td>
                  <td className="border border-slate-300 p-1 text-center font-mono font-medium">
                    {s.student.studentCode}
                  </td>
                  <td className="border border-slate-300 p-1 font-medium">{s.student.fullName}</td>
                  <td className="border border-slate-300 p-1 text-center font-mono">{s.totalSummoned}</td>
                  <td className="border border-slate-300 p-1 text-center font-mono font-bold text-slate-800">
                    {s.attended}
                  </td>
                  <td className="border border-slate-300 p-1 text-center font-mono text-amber-700">
                    {s.absentExcused}
                  </td>
                  <td className="border border-slate-300 p-1 text-center font-mono text-rose-700">
                    {s.absentUnexcused}
                  </td>
                  <td className="border border-slate-300 p-1 text-center font-mono font-bold">
                    {s.attendanceRate}%
                  </td>
                  <td className={`border border-slate-300 p-1 text-center ${evalColor}`}>
                    {evalText}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Official Signatures Section */}
      <div className="grid grid-cols-2 text-center text-xs pt-4 border-t border-slate-200">
        <div>
          <p className="font-bold uppercase text-slate-900">BAN CÁN SỰ LỚP MTT64ĐH</p>
          <p className="text-[11px] text-slate-500 italic mt-0.5">(Ký và ghi rõ họ tên)</p>
          <div className="h-20"></div>
          <p className="font-semibold text-slate-800">Lớp trưởng / Bí thư chi đoàn</p>
        </div>

        <div>
          <p className="text-slate-600 italic mb-1">{dateStr}</p>
          <p className="font-bold uppercase text-slate-900">CỐ VẤN HỌC TẬP</p>
          <p className="text-[11px] text-slate-500 italic mt-0.5">(Ký và ghi rõ họ tên)</p>
          <div className="h-20"></div>
          <p className="font-semibold text-slate-900">{advisorName}</p>
        </div>
      </div>
    </div>
  );
};
