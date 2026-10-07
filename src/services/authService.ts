import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, googleProvider, db } from './firebase';
import { StudentProfile } from '../models/types';
import { INITIAL_STUDENT_PROFILE } from '../data/seedData';

export interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
}

/**
 * Sign in with Google using popup provider.
 */
export async function signInWithGoogle(): Promise<{ user: User; profile: StudentProfile }> {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    const profile = await syncUserProfile(user);
    return { user, profile };
  } catch (error: any) {
    console.error('Google Sign-in Error:', error);
    throw error;
  }
}

/**
 * Sign in with email and password.
 */
export async function signInWithEmail(email: string, pass: string): Promise<{ user: User; profile: StudentProfile }> {
  try {
    const result = await signInWithEmailAndPassword(auth, email, pass);
    const user = result.user;
    const profile = await syncUserProfile(user);
    return { user, profile };
  } catch (error: any) {
    console.error('Email Sign-in Error:', error);
    throw error;
  }
}

/**
 * Sign up with email and password.
 */
export async function signUpWithEmail(
  email: string,
  pass: string,
  fullName: string,
  university: string = 'University of Colombo'
): Promise<{ user: User; profile: StudentProfile }> {
  try {
    const result = await createUserWithEmailAndPassword(auth, email, pass);
    const user = result.user;
    const profile: StudentProfile = {
      ...INITIAL_STUDENT_PROFILE,
      id: user.uid,
      name: fullName || user.displayName || 'Sequoia Fellow',
      university,
      memberId: `SQ-${Math.floor(10000 + Math.random() * 90000)}`,
      enrolledSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    };
    await setDoc(doc(db, 'students', user.uid), profile, { merge: true });
    return { user, profile };
  } catch (error: any) {
    console.error('Sign-up Error:', error);
    throw error;
  }
}

/**
 * Sign out current authenticated user.
 */
export async function logOut(): Promise<void> {
  await signOut(auth);
}

/**
 * Synchronize user profile between Firestore and local state.
 */
export async function syncUserProfile(user: User): Promise<StudentProfile> {
  try {
    const docRef = doc(db, 'students', user.uid);
    const snap = await getDoc(docRef);

    if (snap.exists()) {
      return snap.data() as StudentProfile;
    } else {
      // Create new initial student profile for this user
      const newProfile: StudentProfile = {
        ...INITIAL_STUDENT_PROFILE,
        id: user.uid,
        name: user.displayName || 'Sequoia Scholar',
        university: 'University of Colombo',
        memberId: `SQ-${Math.floor(10000 + Math.random() * 90000)}`,
        enrolledSince: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      };
      await setDoc(docRef, newProfile);
      return newProfile;
    }
  } catch (err) {
    console.warn('Firestore profile sync error (using cached profile):', err);
    // Fallback to local profile with user credentials
    return {
      ...INITIAL_STUDENT_PROFILE,
      id: user.uid,
      name: user.displayName || INITIAL_STUDENT_PROFILE.name
    };
  }
}

/**
 * Subscribe to Auth State Changes.
 */
export function subscribeToAuth(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}
