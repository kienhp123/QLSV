import * as XLSX from 'xlsx';
import { SummonEvent, Student, StudentStats } from '../types';

/**
 * Remove Vietnamese accents and special characters for a clean file name
 */
export function slugifyVietnamese(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .slice(0, 5) // keep first 5 words for summary
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

/**
 * Format status in Vietnamese for export
 */
export function getStatusLabel(status: string): string {
  switch (status) {
    case 'present':
      return 'Có mặt';
    case 'absent_excused':
      return 'Vắng có phép';
    case 'absent_unexcused':
      return 'Vắng không phép';
    case 'late':
      return 'Đi muộn';
    case 'pending':
    default:
      return 'Chưa điểm danh (Ký tên)';
  }
}

/**
 * Generate Excel file for a single Summon Event:
 * Filename format: DanhSachTrieuTap_[TenSuKien]_[YYYYMMDD].xlsx
 */
export function exportEventToExcel(event: SummonEvent, studentsMap: Map<string, Student>): void {
  const eventDateClean = event.date.replace(/-/g, '');
  const titleSlug = slugifyVietnamese(event.title);
  const isReviewed = event.status === 'completed';
  const prefix = isReviewed ? 'KetQuaDiemDanh' : 'DanhSachTrieuTap';
  const fileName = `${prefix}_${titleSlug}_${eventDateClean}.xlsx`;

  // Build rows array of arrays (AOA)
  const aoa: any[][] = [];

  // Title & Header info
  aoa.push(['LỚP: MTT64ĐH', '', '', '', 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM']);
  aoa.push(['CỐ VẤN HỌC TẬP', '', '', '', 'Độc lập - Tự do - Hạnh phúc']);
  aoa.push([]);
  aoa.push([isReviewed ? 'DANH SÁCH ĐIỂM DANH SINH VIÊN THAM DỰ SỰ KIỆN' : 'DANH SÁCH SINH VIÊN ĐƯỢC TRIỆU TẬP THAM DỰ SỰ KIỆN']);
  aoa.push([]);
  aoa.push(['Tên sự kiện:', event.title]);
  aoa.push(['Thời gian:', `${event.startTime} - ${event.endTime}, Ngày ${event.date}`]);
  aoa.push(['Địa điểm:', event.location]);
  aoa.push(['Đơn vị tổ chức:', event.organizer || 'Ban Cố vấn / Khoa']);
  aoa.push(['Trang phục / Yêu cầu:', event.dressCode || 'Lịch sự / Đồng phục']);
  aoa.push(['Cố vấn học tập:', event.advisorName || 'Cố vấn học tập MTT64ĐH']);
  aoa.push(['Tổng số sinh viên được triệu tập:', `${event.participants.length} sinh viên`]);
  
  if (isReviewed) {
    const presentCount = event.participants.filter(p => p.status === 'present').length;
    const excusedCount = event.participants.filter(p => p.status === 'absent_excused').length;
    const unexcusedCount = event.participants.filter(p => p.status === 'absent_unexcused').length;
    const lateCount = event.participants.filter(p => p.status === 'late').length;
    aoa.push(['Tổng kết điểm danh:', `Có mặt: ${presentCount} | Vắng có phép: ${excusedCount} | Vắng không phép: ${unexcusedCount} | Muộn: ${lateCount}`]);
  }

  aoa.push([]);

  // Table columns
  aoa.push([
    'STT',
    'Mã Sinh Viên',
    'Họ và Tên',
    'Lớp',
    isReviewed ? 'Trạng thái điểm danh' : 'Ký tên / Điểm danh',
    'Ghi chú'
  ]);

  // Table rows
  event.participants.forEach((p, idx) => {
    const student = studentsMap.get(p.studentCode);
    const fullName = student ? student.fullName : p.studentCode;
    const className = student ? student.className : 'MTT64ĐH';
    const statusText = isReviewed ? getStatusLabel(p.status) : '';
    const noteText = p.notes || '';

    aoa.push([
      idx + 1,
      p.studentCode,
      fullName,
      className,
      statusText,
      noteText
    ]);
  });

  // Footer signatures
  aoa.push([]);
  aoa.push(['', '', '', '', `Ngày ...... tháng ...... năm 20......`]);
  aoa.push([
    'ĐẠI DIỆN SINH VIÊN / LỚP TRƯỞNG',
    '',
    '',
    '',
    'CỐ VẤN HỌC TẬP'
  ]);
  aoa.push(['(Ký và ghi rõ họ tên)', '', '', '', '(Ký và ghi rõ họ tên)']);
  aoa.push([]);
  aoa.push([]);
  aoa.push([]);

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);

  // Column widths
  worksheet['!cols'] = [
    { wch: 6 },  // STT
    { wch: 16 }, // MSV
    { wch: 28 }, // Họ và tên
    { wch: 14 }, // Lớp
    { wch: 24 }, // Ký tên / Trạng thái
    { wch: 30 }, // Ghi chú
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'DanhSach');
  XLSX.writeFile(workbook, fileName);
}

/**
 * Export overall attendance statistics table to Excel
 */
export function exportStatsToExcel(
  stats: StudentStats[],
  totalEvents: number,
  dateRangeLabel: string
): void {
  const fileName = `ThongKe_TrieuTap_MTT64DH_${slugifyVietnamese(dateRangeLabel)}_${new Date().toISOString().slice(0, 10)}.xlsx`;

  const aoa: any[][] = [];
  aoa.push(['BẢNG THỐNG KÊ THAM GIA TRIỆU TẬP SINH VIÊN LỚP MTT64ĐH']);
  aoa.push(['Khoảng thời gian:', dateRangeLabel]);
  aoa.push(['Tổng số sự kiện đã tổ chức:', `${totalEvents} sự kiện`]);
  aoa.push(['Ngày xuất báo cáo:', new Date().toLocaleDateString('vi-VN')]);
  aoa.push([]);

  aoa.push([
    'STT',
    'Mã Sinh Viên',
    'Họ và Tên',
    'Lớp',
    'Số lần triệu tập',
    'Có mặt',
    'Vắng có phép',
    'Vắng không phép',
    'Đi muộn',
    'Tỉ lệ tham dự (%)',
    'Đánh giá chuyên cần'
  ]);

  stats.forEach((item, idx) => {
    let evaluation = 'Tốt';
    if (item.totalSummoned === 0) {
      evaluation = 'Chưa triệu tập';
    } else if (item.attendanceRate >= 80) {
      evaluation = 'Tích cực / Đạt tốt';
    } else if (item.attendanceRate >= 60) {
      evaluation = 'Đạt yêu cầu';
    } else {
      evaluation = 'Cần nhắc nhở / Phê bình';
    }

    aoa.push([
      idx + 1,
      item.student.studentCode,
      item.student.fullName,
      item.student.className,
      item.totalSummoned,
      item.attended,
      item.absentExcused,
      item.absentUnexcused,
      item.late,
      `${item.attendanceRate}%`,
      evaluation
    ]);
  });

  const worksheet = XLSX.utils.aoa_to_sheet(aoa);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 15 },
    { wch: 28 },
    { wch: 12 },
    { wch: 16 },
    { wch: 12 },
    { wch: 15 },
    { wch: 18 },
    { wch: 12 },
    { wch: 18 },
    { wch: 24 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'ThongKe');
  XLSX.writeFile(workbook, fileName);
}
