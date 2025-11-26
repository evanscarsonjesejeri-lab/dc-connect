// firebase.js
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-app.js';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc
} from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-firestore.js';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-auth.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/10.4.0/firebase-analytics.js';

// 🔹 Firebase config (from your project)
const firebaseConfig = {
  apiKey: "AIzaSyB9w5IbC8NvPcCKJAUt78o2OAZy-yHy-IA",
  authDomain: "dc-conect.firebaseapp.com",
  projectId: "dc-conect",
  storageBucket: "dc-conect.firebasestorage.app",
  messagingSenderId: "973524844356",
  appId: "1:973524844356:web:4ec3e7b5940421211d6111",
  measurementId: "G-1CCNMWRLPR"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);

// Export modules for your app.js
export {
  db,
  auth,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  updateDoc,
  doc,
  signInWithEmailAndPassword,
  signOut
};
