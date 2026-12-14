import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  limit,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { SummonEvent, Student } from '../types';

export interface ClassDocData {
  className: string;
  advisorName: string;
  students: Student[];
  ownerId: string;
  updatedAt: string;
}

export function subscribeUserEvents(
  uid: string,
  onData: (events: SummonEvent[]) => void,
  onError?: (err: unknown) => void
) {
  const path = 'events';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(100)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const events: SummonEvent[] = [];
        snapshot.forEach((docSnap) => {
          events.push(docSnap.data() as SummonEvent);
        });
        // Sort newest first
        events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        onData(events);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
        onError?.(error);
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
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
  className: string,
  uid: string
): Promise<ClassDocData | null> {
  const path = `classes/${className}`;
  try {
    const snap = await getDoc(doc(db, 'classes', className));
    if (snap.exists()) {
      const data = snap.data() as ClassDocData;
      if (data.ownerId === uid) {
        return data;
      }
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}
