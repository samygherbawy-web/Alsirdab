import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDZ8BQvCOpAKVh7I9UcHoHpLhY5w5uJjkc",
  authDomain: "alsirdab-e48cf.firebaseapp.com",
  projectId: "alsirdab-e48cf",
  storageBucket: "alsirdab-e48cf.firebasestorage.app",
  messagingSenderId: "501107145625",
  appId: "1:501107145625:web:18b73aa2a1c828b8f67108"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
