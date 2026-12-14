import { Student, SummonEvent } from '../types';
import { INITIAL_STUDENTS, INITIAL_EVENTS } from '../data/initialStudents';

const STORAGE_KEYS = {
  STUDENTS: 'mtt64dh_students_v1',
  EVENTS: 'mtt64dh_events_v1',
  ADVISOR: 'mtt64dh_advisor_name_v1',
};

export function getStoredStudents(): Student[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
      return INITIAL_STUDENTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading students from localStorage:', err);
    return INITIAL_STUDENTS;
  }
}

export function saveStoredStudents(students: Student[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  } catch (err) {
    console.error('Error saving students to localStorage:', err);
  }
}

export function getStoredEvents(): SummonEvent[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EVENTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(INITIAL_EVENTS));
      return INITIAL_EVENTS;
    }
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading events from localStorage:', err);
    return INITIAL_EVENTS;
  }
}

export function saveStoredEvents(events: SummonEvent[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
  } catch (err) {
    console.error('Error saving events to localStorage:', err);
  }
}

export function getStoredAdvisorName(): string {
  try {
    return localStorage.getItem(STORAGE_KEYS.ADVISOR) || 'Cố vấn học tập lớp MTT64ĐH';
  } catch {
    return 'Cố vấn học tập lớp MTT64ĐH';
  }
}

export function saveStoredAdvisorName(name: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.ADVISOR, name);
  } catch (err) {
    console.error('Error saving advisor name:', err);
  }
}

export function exportBackupJSON(): void {
  const data = {
    exportDate: new Date().toISOString(),
    students: getStoredStudents(),
    events: getStoredEvents(),
    advisorName: getStoredAdvisorName(),
    version: '1.0',
  };
  const jsonString = JSON.stringify(data, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `DuLieu_TrieuTap_MTT64DH_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importBackupJSON(file: File): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed.students)) {
          saveStoredStudents(parsed.students);
        }
        if (Array.isArray(parsed.events)) {
          saveStoredEvents(parsed.events);
        }
        if (parsed.advisorName) {
          saveStoredAdvisorName(parsed.advisorName);
        }
        resolve(true);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Lỗi khi đọc tệp tin'));
    reader.readAsText(file);
  });
}

export function resetAllDataToDefault(): void {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(INITIAL_STUDENTS));
  localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(INITIAL_EVENTS));
  localStorage.setItem(STORAGE_KEYS.ADVISOR, 'Cố vấn học tập lớp MTT64ĐH');
}
