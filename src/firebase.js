import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

// Vite reads env vars that start with VITE_.
// Create a `.env` file in the project root (see `.env.example`).
// const firebaseConfig = {
//   apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
//   authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
//   projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
//   storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
//   messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
//   appId: import.meta.env.VITE_FIREBASE_APP_ID,
// }
const firebaseConfig = {
  apiKey: "AIzaSyDjfgasm5X8ljvPLOVw-aZfLtOnlPnSK3o",
  authDomain: "style-tracker-app.firebaseapp.com",
  projectId: "style-tracker-app",
  storageBucket: "style-tracker-app.firebasestorage.app",
  messagingSenderId: "359738335533",
  appId: "1:359738335533:web:002b23dfa52e4d133ef3a4",
  measurementId: "G-40YFKH9F2W"
};

const missing = Object.entries(firebaseConfig)
  .filter(([, v]) => !v)
  .map(([k]) => k)
if (missing.length) {
  // Throw early so you immediately see a clear error in dev/build.
  throw new Error(
    `Missing Firebase env vars: ${missing.join(', ')}. Create a .env file (see .env.example).`
  )
}

const app = initializeApp(firebaseConfig)

export const db = getFirestore(app)
export const storage = getStorage(app)

