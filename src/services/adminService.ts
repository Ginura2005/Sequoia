import { collection, doc, setDoc, deleteDoc, getDocs, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';
import { Venue } from '../models/types';
import { SEED_VENUES } from '../data/seedData';
import { isValidEmail } from '../utils/security';

export const SUPER_ADMIN_EMAIL = 'buddilaginura@gmail.com';

export interface AdminUser {
  email: string;
  role: 'superadmin' | 'admin';
  addedBy?: string;
  addedAt?: any;
}

const DEFAULT_ADMINS: AdminUser[] = [
  {
    email: SUPER_ADMIN_EMAIL,
    role: 'superadmin',
    addedBy: 'System Initiator',
  },
];

/**
 * Check if an email address has administrative privileges.
 */
export async function isUserAdmin(email: string | null | undefined): Promise<boolean> {
  if (!email) return false;
  const clean = email.toLowerCase().trim();
  if (clean === SUPER_ADMIN_EMAIL.toLowerCase()) return true;

  try {
    const admins = await fetchAdminList();
    return admins.some((a) => a.email.toLowerCase() === clean);
  } catch {
    return clean === SUPER_ADMIN_EMAIL.toLowerCase();
  }
}

/**
 * Fetch list of all active network admins.
 */
export async function fetchAdminList(): Promise<AdminUser[]> {
  try {
    const snap = await getDocs(collection(db, 'admins'));
    const list: AdminUser[] = [];
    snap.forEach((d) => {
      list.push(d.data() as AdminUser);
    });

    // Ensure super admin is always in the list
    if (!list.some((a) => a.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase())) {
      list.unshift(DEFAULT_ADMINS[0]);
    }

    // Cache locally
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('sequoia_admin_list', JSON.stringify(list));
    }
    return list;
  } catch (err) {
    console.warn('Firestore admin fetch fallback (using local cache):', err);
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem('sequoia_admin_list');
      if (saved) return JSON.parse(saved);
    }
    return DEFAULT_ADMINS;
  }
}

/**
 * Add a new administrator email (granted by Super Admin or existing admin).
 */
export async function addAdminEmail(
  newEmail: string,
  addedBy: string = SUPER_ADMIN_EMAIL
): Promise<{ success: boolean; message: string }> {
  const clean = newEmail.toLowerCase().trim();
  if (!isValidEmail(clean)) {
    return { success: false, message: 'Please enter a valid email address.' };
  }

  const adminObj: AdminUser = {
    email: clean,
    role: 'admin',
    addedBy,
    addedAt: new Date().toISOString(),
  };

  try {
    const docRef = doc(db, 'admins', clean.replace(/[@.]/g, '_'));
    await setDoc(docRef, {
      ...adminObj,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore add admin fallback (persisting locally):', err);
  }

  // Persist locally
  if (typeof localStorage !== 'undefined') {
    const current = await fetchAdminList();
    if (!current.some((a) => a.email.toLowerCase() === clean)) {
      current.push(adminObj);
      localStorage.setItem('sequoia_admin_list', JSON.stringify(current));
    }
  }

  return { success: true, message: `Administrator access granted to ${clean}.` };
}

/**
 * Remove an administrator (Super Admin cannot be removed).
 */
export async function removeAdminEmail(emailToRemove: string): Promise<{ success: boolean; message: string }> {
  const clean = emailToRemove.toLowerCase().trim();
  if (clean === SUPER_ADMIN_EMAIL.toLowerCase()) {
    return { success: false, message: 'Primary Super Admin account cannot be removed.' };
  }

  try {
    const docRef = doc(db, 'admins', clean.replace(/[@.]/g, '_'));
    await deleteDoc(docRef);
  } catch (err) {
    console.warn('Firestore remove admin fallback:', err);
  }

  if (typeof localStorage !== 'undefined') {
    const current = await fetchAdminList();
    const filtered = current.filter((a) => a.email.toLowerCase() !== clean);
    localStorage.setItem('sequoia_admin_list', JSON.stringify(filtered));
  }

  return { success: true, message: `Removed admin privileges for ${clean}.` };
}

/**
 * Save new restaurant / cafe sanctuary to Firestore and local state.
 */
export async function saveNewVenue(venue: Venue): Promise<void> {
  try {
    const venueDoc = doc(db, 'venues', venue.id);
    await setDoc(venueDoc, {
      ...venue,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Firestore save venue fallback (saved locally):', err);
  }

  if (typeof localStorage !== 'undefined') {
    const existingStr = localStorage.getItem('sequoia_custom_venues');
    const list: Venue[] = existingStr ? JSON.parse(existingStr) : [];
    list.push(venue);
    localStorage.setItem('sequoia_custom_venues', JSON.stringify(list));
  }
}

/**
 * Load all venues (Seed venues + Firestore customized venues).
 */
export async function fetchAllNetworkVenues(): Promise<Venue[]> {
  const merged: Venue[] = [...SEED_VENUES];

  try {
    const snap = await getDocs(collection(db, 'venues'));
    snap.forEach((d) => {
      const v = d.data() as Venue;
      if (!merged.some((existing) => existing.id === v.id)) {
        merged.push(v);
      }
    });
  } catch (err) {
    console.warn('Firestore fetch venues fallback:', err);
  }

  // Load local custom venues
  if (typeof localStorage !== 'undefined') {
    const localStr = localStorage.getItem('sequoia_custom_venues');
    if (localStr) {
      const localVenues: Venue[] = JSON.parse(localStr);
      localVenues.forEach((lv) => {
        if (!merged.some((existing) => existing.id === lv.id)) {
          merged.push(lv);
        }
      });
    }
  }

  return merged;
}
