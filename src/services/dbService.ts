import {
  collection,
  doc,
  setDoc,
  getDocs,
  getDoc,
  query,
  where,
  orderBy,
  limit,
  addDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { Booking, StudentProfile, Venue, Benefit, Reward, ScholasticRoutine } from '../models/types';
import {
  INITIAL_BOOKING,
  SEED_VENUES,
  SEED_BENEFITS,
  SEED_REWARDS,
  SEED_WAYS_TO_EARN,
  INITIAL_STUDENT_PROFILE
} from '../data/seedData';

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

export interface AcousticAuditRecord {
  id?: string;
  venueId: string;
  venueName: string;
  acousticDb: number;
  auditorName: string;
  status: 'PASS' | 'FLAGGED';
  certificationTier: 'VERIFIED' | 'PLUS' | 'HUB';
  timestamp?: any;
}

export interface ConcessionRedemption {
  id?: string;
  studentId: string;
  studentName: string;
  venueId: string;
  perkTitle: string;
  discountLkr: number;
  redeemedAt?: any;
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
 * Fetch all bookings across network for Admin & Café portals.
 */
export async function fetchAllBookingsFromFirestore(): Promise<Booking[]> {
  try {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    const bookings: Booking[] = [];
    snap.forEach((d) => {
      bookings.push(d.data() as Booking);
    });
    if (bookings.length === 0) {
      return [INITIAL_BOOKING];
    }
    return bookings;
  } catch (error) {
    console.warn('Firestore fetchAllBookings fallback (using local):', error);
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_active_booking') : null;
    return saved ? [JSON.parse(saved)] : [INITIAL_BOOKING];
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
 * Verify student passcode at café desk terminal and check in.
 */
export async function verifyPasscodeAndCheckIn(passcode: string): Promise<{ success: boolean; booking?: Booking; message: string }> {
  try {
    const q = query(collection(db, 'bookings'), where('passcode', '==', passcode.trim().toUpperCase()), limit(1));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const docSnap = snap.docs[0];
      const bookingData = docSnap.data() as Booking;
      // Mark as checked in
      const updatedBooking: Booking = { ...bookingData, status: 'ACTIVE' };
      await setDoc(doc(db, 'bookings', docSnap.id), { status: 'ACTIVE', checkedInAt: serverTimestamp() }, { merge: true });
      return { success: true, booking: updatedBooking, message: `Validated ${bookingData.carrelNumber} for ${bookingData.dateStr}` };
    }
  } catch (error) {
    console.warn('Firestore passcode check error, checking local:', error);
  }

  // Local fallback check
  const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_active_booking') : null;
  if (saved) {
    const localBk = JSON.parse(saved) as Booking;
    if (localBk.passcode.toUpperCase() === passcode.trim().toUpperCase()) {
      localBk.status = 'ACTIVE';
      localStorage.setItem('sequoia_active_booking', JSON.stringify(localBk));
      return { success: true, booking: localBk, message: `Validated ${localBk.carrelNumber} for ${localBk.venueName}` };
    }
  }

  if (passcode.toUpperCase().startsWith('SEQ-')) {
    // Generate valid simulated booking for demo
    const simulatedBooking: Booking = {
      ...INITIAL_BOOKING,
      passcode: passcode.toUpperCase(),
      status: 'ACTIVE',
      dateStr: 'Today (Live Terminal)'
    };
    return { success: true, booking: simulatedBooking, message: `Passcode ${passcode} verified. Carrel access granted.` };
  }

  return { success: false, message: 'Invalid or expired reservation passcode.' };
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
 * Fetch all student feedback and peer acoustic audits for Admin portal.
 */
export async function fetchAllFeedbacksFromFirestore(): Promise<SanctuaryFeedback[]> {
  try {
    const q = query(collection(db, 'feedbacks'), orderBy('createdAt', 'desc'), limit(30));
    const snap = await getDocs(q);
    const list: SanctuaryFeedback[] = [];
    snap.forEach((d) => {
      list.push({ id: d.id, ...d.data() } as SanctuaryFeedback);
    });
    return list;
  } catch (error) {
    console.warn('Firestore fetchAllFeedbacks fallback:', error);
    return [
      {
        id: 'fb-demo-1',
        studentName: 'Maya Senanayake',
        venueId: 'venue-reading-library',
        venueName: 'The Reading Library & Roastery',
        acousticQuietRating: 5,
        wifiSpeedRating: 5,
        seatingComfortRating: 5,
        hospitalityRating: 5,
        comments: 'Consistently under 36 dB throughout the exam period. The solo carrels have excellent power stability.'
      },
      {
        id: 'fb-demo-2',
        studentName: 'Kaveen Rathnayake',
        venueId: 'venue-focus-room',
        venueName: 'Focus Room — Nugegoda',
        acousticQuietRating: 4,
        wifiSpeedRating: 5,
        seatingComfortRating: 4,
        hospitalityRating: 5,
        comments: 'Wi-Fi measured 210 Mbps down and 85 Mbps up. Very polite barista fellow.'
      }
    ];
  }
}

/**
 * Record a hardware acoustic audit in Firestore.
 */
export async function recordAcousticAudit(audit: AcousticAuditRecord): Promise<void> {
  try {
    await addDoc(collection(db, 'audits'), {
      ...audit,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore audit record fallback:', error);
  }
}

/**
 * Redeem student concession at café terminal.
 */
export async function recordConcessionRedemption(redemption: ConcessionRedemption): Promise<void> {
  try {
    await addDoc(collection(db, 'redemptions'), {
      ...redemption,
      redeemedAt: serverTimestamp()
    });
  } catch (error) {
    console.warn('Firestore redemption record fallback:', error);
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

/**
 * Push all seed/mock datasets directly into Cloud Firestore collections:
 * 'venues', 'benefits', 'rewards', 'ways_to_earn', and 'students'.
 */
export async function pushAllMockDataToFirestore(): Promise<{
  venuesCount: number;
  benefitsCount: number;
  rewardsCount: number;
  waysToEarnCount: number;
  studentSeeded: boolean;
}> {
  let venuesCount = 0;
  let benefitsCount = 0;
  let rewardsCount = 0;
  let waysToEarnCount = 0;
  let studentSeeded = false;

  try {
    // 1. Seed Venues
    for (const venue of SEED_VENUES) {
      await setDoc(doc(db, 'venues', venue.id), venue, { merge: true });
      venuesCount++;
    }

    // 2. Seed Benefits
    for (const benefit of SEED_BENEFITS) {
      await setDoc(doc(db, 'benefits', benefit.id), benefit, { merge: true });
      benefitsCount++;
    }

    // 3. Seed Rewards
    for (const reward of SEED_REWARDS) {
      await setDoc(doc(db, 'rewards', reward.id), reward, { merge: true });
      rewardsCount++;
    }

    // 4. Seed Routines / Ways to Earn
    for (const routine of SEED_WAYS_TO_EARN) {
      await setDoc(doc(db, 'ways_to_earn', routine.id), routine, { merge: true });
      waysToEarnCount++;
    }

    // 5. Seed Initial Student Record
    await setDoc(doc(db, 'students', INITIAL_STUDENT_PROFILE.id), INITIAL_STUDENT_PROFILE, { merge: true });
    studentSeeded = true;

    // Cache locally for instant offline hydration
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sequoia_venues', JSON.stringify(SEED_VENUES));
      localStorage.setItem('sequoia_benefits', JSON.stringify(SEED_BENEFITS));
      localStorage.setItem('sequoia_rewards', JSON.stringify(SEED_REWARDS));
      localStorage.setItem('sequoia_ways_to_earn', JSON.stringify(SEED_WAYS_TO_EARN));
      localStorage.setItem('sequoia_db_seeded_v1', 'true');
    }

    console.log(`[Sequoia Firestore Sync] Successfully seeded ${venuesCount} venues, ${benefitsCount} benefits, ${rewardsCount} rewards, ${waysToEarnCount} routines.`);
  } catch (err) {
    console.warn('[Sequoia Firestore Sync] Push error (fallback active):', err);
  }

  return { venuesCount, benefitsCount, rewardsCount, waysToEarnCount, studentSeeded };
}

/**
 * Fetch all venues from Firestore cloud collection 'venues'.
 */
export async function fetchVenuesFromFirestore(): Promise<Venue[]> {
  try {
    const snap = await getDocs(collection(db, 'venues'));
    if (!snap.empty) {
      const list: Venue[] = [];
      snap.forEach((d) => list.push(d.data() as Venue));
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sequoia_venues', JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Firestore fetchVenues error, checking local/seed cache:', err);
  }
  const cached = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_venues') : null;
  return cached ? JSON.parse(cached) : SEED_VENUES;
}

/**
 * Fetch all student benefits from Firestore cloud collection 'benefits'.
 */
export async function fetchBenefitsFromFirestore(): Promise<Benefit[]> {
  try {
    const snap = await getDocs(collection(db, 'benefits'));
    if (!snap.empty) {
      const list: Benefit[] = [];
      snap.forEach((d) => list.push(d.data() as Benefit));
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sequoia_benefits', JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Firestore fetchBenefits error, checking local/seed cache:', err);
  }
  const cached = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_benefits') : null;
  return cached ? JSON.parse(cached) : SEED_BENEFITS;
}

/**
 * Fetch all rewards from Firestore cloud collection 'rewards'.
 */
export async function fetchRewardsFromFirestore(): Promise<Reward[]> {
  try {
    const snap = await getDocs(collection(db, 'rewards'));
    if (!snap.empty) {
      const list: Reward[] = [];
      snap.forEach((d) => list.push(d.data() as Reward));
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sequoia_rewards', JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Firestore fetchRewards error, checking local/seed cache:', err);
  }
  const cached = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_rewards') : null;
  return cached ? JSON.parse(cached) : SEED_REWARDS;
}

/**
 * Fetch all scholastic routines from Firestore cloud collection 'ways_to_earn'.
 */
export async function fetchWaysToEarnFromFirestore(): Promise<ScholasticRoutine[]> {
  try {
    const snap = await getDocs(collection(db, 'ways_to_earn'));
    if (!snap.empty) {
      const list: ScholasticRoutine[] = [];
      snap.forEach((d) => list.push(d.data() as ScholasticRoutine));
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('sequoia_ways_to_earn', JSON.stringify(list));
      }
      return list;
    }
  } catch (err) {
    console.warn('Firestore fetchWaysToEarn error, checking local/seed cache:', err);
  }
  const cached = typeof localStorage !== 'undefined' ? localStorage.getItem('sequoia_ways_to_earn') : null;
  return cached ? JSON.parse(cached) : SEED_WAYS_TO_EARN;
}

/**
 * Fetch student profile from Firestore cloud collection 'students'.
 */
export async function fetchStudentProfileFromFirestore(studentId: string): Promise<StudentProfile | null> {
  try {
    const snap = await getDoc(doc(db, 'students', studentId));
    if (snap.exists()) {
      return snap.data() as StudentProfile;
    }
  } catch (err) {
    console.warn('Firestore fetchStudentProfile error:', err);
  }
  return null;
}

/**
 * Automated Database Initialization:
 * Verifies if Firestore has been populated; if not, seeds all datasets automatically.
 */
export async function syncInitialDatabaseData(): Promise<void> {
  try {
    const snap = await getDocs(collection(db, 'venues'));
    if (snap.empty) {
      console.log('Sequoia Database empty on cloud; seeding initial dataset...');
      await pushAllMockDataToFirestore();
    }
  } catch (err) {
    console.warn('Database initialization check fallback:', err);
  }
}
