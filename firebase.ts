import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAq_TMJwyOB4pPwFoB8K4K-toA7H5zbf7I",
  authDomain: "pos-machine-b9f49.firebaseapp.com",
  databaseURL: "https://pos-machine-b9f49-default-rtdb.firebaseio.com",
  projectId: "pos-machine-b9f49",
  storageBucket: "pos-machine-b9f49.firebasestorage.app",
  messagingSenderId: "263163634532",
  appId: "1:263163634532:web:afedadf17420ea95d61071"
};

// Initialize Firebase using Modular API
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);