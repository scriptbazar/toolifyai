import { initializeApp, getApps, getApp, type FirebaseOptions } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, getFirestore, memoryLocalCache, type Firestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig: FirebaseOptions = {
  apiKey: "AIzaSyCr9mGn2d7OWTX3B-TKxvO3kb7gB_yABdE",
  authDomain: "toolifyai-7sfvi.firebaseapp.com",
  projectId: "toolifyai-7sfvi",
  storageBucket: "toolifyai-7sfvi.appspot.com",
  messagingSenderId: "69818852370",
  appId: "1:69818852370:web:375b674cfee5e2c863e4cb",
  measurementId: "G-TPHVVFR0YT"
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Firestore cleanly with auto-detect long polling for maximum network resilience
let db: Firestore;
try {
  db = typeof window !== 'undefined'
    ? initializeFirestore(app, {
        localCache: memoryLocalCache(),
        experimentalAutoDetectLongPolling: true,
      })
    : getFirestore(app);
} catch (e) {
  db = getFirestore(app);
}

export { app, auth, db };
