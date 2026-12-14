export type AttendanceStatus = 'present' | 'absent_excused' | 'absent_unexcused' | 'late' | 'pending';

export interface Student {
  stt: number;
  studentCode: string; // MSV
  fullName: string;
  className: string; // MTT64ĐH
  phone?: string;
  email?: string;
  notes?: string;
}

export interface EventParticipant {
  studentCode: string;
  status: AttendanceStatus;
  checkInTime?: string;
  notes?: string; // Lý do vắng, ghi chú khác
}

export interface SummonEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  location: string;
  organizer: string;
  dressCode?: string;
  description?: string;
  advisorName: string;
  participants: EventParticipant[];
  status: 'upcoming' | 'ongoing' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface StudentStats {
  student: Student;
  totalSummoned: number;
  attended: number;
  absentExcused: number;
  absentUnexcused: number;
  late: number;
  attendanceRate: number; // 0 - 100
}

export interface DateRangeFilter {
  startDate: string;
  endDate: string;
  label?: string;
}
