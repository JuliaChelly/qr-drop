import { initializeApp, getApps } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCbY5EEU_D93ElS9clkk0682jin268w30M",
  authDomain: "qr-drop-55664.firebaseapp.com",
  projectId: "qr-drop-55664",
  storageBucket: "qr-drop-55664.firebasestorage.app",
  messagingSenderId: "401172378761",
  appId: "1:401172378761:web:00f8d811c719b4550bc258",
};

// Initialize Firebase (prevent duplicate initialization)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Auth - Google Sign-In
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Firestore - QR code data storage
export const db = getFirestore(app);

// Storage - File uploads
export const storage = getStorage(app);

export default app;
