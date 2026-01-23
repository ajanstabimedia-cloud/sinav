
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAgM_LsQsa4x74CY6WDtKYKV2vuHp93lDY",
  authDomain: "ekyscepte-e7096.firebaseapp.com",
  databaseURL: "https://ekyscepte-e7096-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "ekyscepte-e7096",
  storageBucket: "ekyscepte-e7096.firebasestorage.app",
  messagingSenderId: "331314597513",
  appId: "1:331314597513:web:8025676b0814ac855ac058"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getDatabase(app);
export const auth = getAuth(app);

/*
================================================================================
FIREBASE REALTIME DATABASE RULES
================================================================================
For the application to work securely and without warnings in the console,
copy the following rules to your Firebase Console > Realtime Database > Rules tab:

{
  "rules": {
    ".read": true,
    ".write": true,
    "waiting_rooms": {
      ".indexOn": [".key"]
    }
  }
}

Note: The ".read": true and ".write": true are for development/test mode.
For production, you should implement proper authentication rules.
================================================================================
*/
