import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Firebase web API keys are safe to expose in client code; access is
// controlled by Firestore Security Rules, not by key secrecy.
const firebaseConfig = {
  apiKey: "AIzaSyBOyx6G8-p3Hg50HUNhzm9PJHbh4AP0h-Q",
  authDomain: "chatappdemo-e1b26.firebaseapp.com",
  projectId: "chatappdemo-e1b26",
  storageBucket: "chatappdemo-e1b26.firebasestorage.app",
  messagingSenderId: "553668512426",
  appId: "1:553668512426:web:05d61b08d4f5b96c7e5ed3",
  measurementId: "G-20QE356L8C",
};

// Only the app and Auth load with the sign-in screen. Firestore lives in
// ./firestore.ts, which only the lazily loaded chat imports.
export const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
