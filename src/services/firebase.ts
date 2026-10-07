import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

export const firebaseConfig = {
  projectId: "sequoia-study",
  appId: "1:553325307632:web:1227d927b3b098fc440435",
  storageBucket: "sequoia-study.firebasestorage.app",
  apiKey: "AIzaSyCSoaf87M2TfwRS6W1INUTJu_wpStnQBqI",
  authDomain: "sequoia-study.firebaseapp.com",
  messagingSenderId: "553325307632",
  measurementId: "G-J4ZK4L20DG"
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
