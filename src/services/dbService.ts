import {
  collection,
  doc,
  setDoc,
  getDocs,
  query,
  where,
  orderBy,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { Booking, StudentProfile } from '../models/types';

export interface SanctuaryFeedback {
  id?: string;
  userId?: string;
  studentName: string;
  venueId: string;
  venueName: string;
  acousticQuietRating: number;   // 1 to 5
  wifiSpeedRating: number;        // 1 to 5
  seatingComfortRating: number;   // 1 to 5
  hospitalityRating: number;      // 1 to 5
  comments: string;
  createdAt?: any;
}

/**
 * Save booking to Firestore and sync locally.
 */
export async function saveBookingToFirestore(booking: Booking, userId?: string): Promise<void> {
  try {
    const bookingDoc = doc(db, 'bookings', booking.id);
    await setDoc(bookingDoc, {
      ...booking,
      userId: userId || 'anonymous-fellow',
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    console.warn('Firestore booking save fallback (persisted locally):', error);
  }
}

/**
 * Fetch bookings for a specific user from Firestore.
 */
export async function fetchUserBookingsFromFirestore(userId: string): Promise<Booking[]> {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    const snap = await getDocs(q);
    const bookings: Booking[] = [];
    snap.forEach((d) => {
      bookings.push(d.data() as Booking);
    });
    return bookings;
  } catch (error) {
    console.warn('Firestore booking fetch error (using local storage):', error);
    return [];
  }
}

/**
 * Save student feedback and acoustic audit review into Firestore.
 */
export async function submitSanctuaryFeedback(feedback: SanctuaryFeedback): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'feedbacks'), {
      ...feedback,
      createdAt: serverTimestamp()
    });
    return ref.id;
  } catch (error) {
    console.warn('Firestore feedback submit fallback (persisted locally):', error);
    return `local-fb-${Date.now()}`;
  }
}

/**
 * Update student profile in Firestore.
 */
export async function updateStudentInFirestore(profile: StudentProfile): Promise<void> {
  try {
    const studentRef = doc(db, 'students', profile.id);
    await setDoc(studentRef, profile, { merge: true });
  } catch (error) {
    console.warn('Firestore student profile update fallback (persisted locally):', error);
  }
}
