import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  limit,
  query,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { SummonEvent, Student } from '../types';

export const AUTHORIZED_ADMIN_EMAILS = [
  'hoan101062@st.vimaru.edu.vn',
  'trungkienkdt@gmail.com',
];

export function isUserAdmin(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized);
}

export interface ClassDocData {
  className: string;
  advisorName: string;
  students: Student[];
  ownerId: string;
  updatedAt: string;
}

/**
 * Real-time listener for events (Public read - students and guests can view)
 */
export function subscribeAllEvents(
  onData: (events: SummonEvent[]) => void,
  onError?: (err: unknown) => void
) {
  const path = 'events';
  try {
    const q = query(collection(db, path), limit(100));

    return onSnapshot(
      q,
      (snapshot) => {
        const events: SummonEvent[] = [];
        snapshot.forEach((docSnap) => {
          events.push(docSnap.data() as SummonEvent);
        });
        events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        onData(events);
      },
      (error) => {
        console.warn('Firestore read note (offline or permission):', error);
        onError?.(error);
      }
    );
  } catch (error) {
    console.warn('Error creating query for events:', error);
  }
}

export async function saveEventToFirestore(event: SummonEvent, uid: string): Promise<void> {
  const path = `events/${event.id}`;
  try {
    const payload = {
      ...event,
      ownerId: uid,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'events', event.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEventFromFirestore(eventId: string): Promise<void> {
  const path = `events/${eventId}`;
  try {
    await deleteDoc(doc(db, 'events', eventId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveClassDataToFirestore(
  className: string,
  advisorName: string,
  students: Student[],
  uid: string
): Promise<void> {
  const path = `classes/${className}`;
  try {
    const payload: ClassDocData = {
      className,
      advisorName,
      students,
      ownerId: uid,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'classes', className), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadClassDataFromFirestore(
  className: string
): Promise<ClassDocData | null> {
  const path = `classes/${className}`;
  try {
    const snap = await getDoc(doc(db, 'classes', className));
    if (snap.exists()) {
      return snap.data() as ClassDocData;
    }
    return null;
  } catch (error) {
    console.warn('Error reading class data from Firestore:', error);
    return null;
  }
}
