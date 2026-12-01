// Firebase client setup — project "Mehndicone" (mehndicone-acaa7).
// These are public frontend identifiers (they ship in browser code by
// design), NOT secrets. Never put a service-account key or password here.
import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: 'AIzaSyA6Oer7Bfzl6RQuEk7ui_8YQdsbTZLeMlU',
  authDomain: 'mehndicone-acaa7.firebaseapp.com',
  projectId: 'mehndicone-acaa7',
  storageBucket: 'mehndicone-acaa7.firebasestorage.app',
  messagingSenderId: '738657325276',
  appId: '1:738657325276:web:d207bd8b901767d5736419',
};

// Firestore collection names
export const COLLECTIONS = {
  products: 'products',
  orders: 'orders',
  reviews: 'reviews',
} as const;

// Order statuses (same values as the v2 admin panel)
export const ORDER_STATUSES = [
  'payment_pending', // order placed, screenshot awaiting admin verification
  'confirmed',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
] as const;

let app: FirebaseApp | undefined;
export function getFirebaseApp(): FirebaseApp {
  if (!app) app = initializeApp(firebaseConfig);
  return app;
}

export function getFirebaseAuth(): Auth {
  return getAuth(getFirebaseApp());
}

export function getFirebaseDb(): Firestore {
  return getFirestore(getFirebaseApp());
}

export function getFirebaseStorage(): FirebaseStorage {
  return getStorage(getFirebaseApp());
}
