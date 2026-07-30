// frontend/src/firebase.js

import { initializeApp } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";

import { getFirestore } from "firebase/firestore";

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyDxCdpL8kYwpyMz9dSEnlzsnwVGPxR-uP0",
  authDomain: "edubridgeai-b3b3b.firebaseapp.com",
  projectId: "edubridgeai-b3b3b",
  storageBucket: "edubridgeai-b3b3b.firebasestorage.app",
  messagingSenderId: "318450355421",
  appId: "1:318450355421:web:7c46186e83ac96a6f31f34",
};

// ==========================
// Initialize Firebase
// ==========================

export const app = initializeApp(firebaseConfig);

// ==========================
// Firebase Authentication
// ==========================

export const auth = getAuth(app);

// Keep user logged in after refresh/reopening browser
setPersistence(auth, browserLocalPersistence)
  .then(() => {
    console.log("✅ Firebase Auth Persistence Enabled");
  })
  .catch((error) => {
    console.error("❌ Firebase Persistence Error:", error);
  });

// ==========================
// Google Authentication
// ==========================

export const provider = new GoogleAuthProvider();

// ==========================
// Firestore Database
// ==========================

export const db = getFirestore(app);