import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyAbn5RmtNsZvW1XgOmAuVxHDhv9CeIsITY',
  authDomain: 'academic-archive-87a6f.firebaseapp.com',
  projectId: 'academic-archive-87a6f',
  storageBucket: 'academic-archive-87a6f.firebasestorage.app',
  messagingSenderId: '1070375455416',
  appId: '1:1070375455416:web:05ee016b75801bc4ec424d',
  measurementId: 'G-8GML13RHB9',
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
