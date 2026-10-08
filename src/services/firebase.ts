import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "sequoia-study",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:553325307632:web:1227d927b3b098fc440435",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "sequoia-study.firebasestorage.app",
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCSoaf87M2TfwRS6W1INUTJu_wpStnQBqI",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "sequoia-study.firebaseapp.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "553325307632",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-J4ZK4L20DG"
};

// Initialize Firebase safely (prevent re-initialization in HMR)
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Firebase Auth & Firestore instances
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});
