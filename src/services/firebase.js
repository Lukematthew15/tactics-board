import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAdfF0cxNL1e1e-NQzcUxauCYLAWF2BsuA",
  authDomain: "my-session-planner-686e7.firebaseapp.com",
  projectId: "my-session-planner-686e7",
  storageBucket: "my-session-planner-686e7.firebasestorage.app",
  messagingSenderId: "126380601943",
  appId: "1:126380601943:web:65f508b847506e0201a912",
  measurementId: "G-E0B5RLEYYK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the Auth and Database tools so the rest of Coach OS can use them!
export const auth = getAuth(app);
export const db = getFirestore(app);