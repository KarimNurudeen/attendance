// Firebase Configuration
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA5bIUt5f-OvIX3vDZBttAc4640oizTRog",
  authDomain: "attendance-3587c.firebaseapp.com",
  projectId: "attendance-3587c",
  storageBucket: "attendance-3587c.firebasestorage.app",
  messagingSenderId: "315549451913",
  appId: "1:315549451913:web:88ac3758be9b769d62e858"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;