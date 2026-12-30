import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBrm67sFr8qZomuK2S0P-AXAdx1aE1Ira4",
  authDomain: "smart-mirror-95.firebaseapp.com",
  projectId: "smart-mirror-95",
  storageBucket: "smart-mirror-95.firebasestorage.app",
  messagingSenderId: "806376018013",
  appId: "1:806376018013:web:e3e15e60269663e0263db4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Connect Firestore Database
export const db = getFirestore(app);

// Connect Authentication
export const auth = getAuth(app);