import { Platform } from 'react-native';
import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;

// Lazy init: avoids crashing Expo's static prerender (which evaluates module
// top-level code in Node) when env vars happen to be missing, and defers the
// SDK's API-key validation until the first real auth call.
export function getFirebaseApp(): FirebaseApp {
  if (_app) return _app;
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
    throw new Error(
      'Firebase config missing. Set EXPO_PUBLIC_FIREBASE_* in .env (local) or in repo Variables (CI).'
    );
  }
  _app = getApps()[0] ?? initializeApp(firebaseConfig);
  return _app;
}

export function getAuthClient(): Auth {
  if (_auth) return _auth;
  const app = getFirebaseApp();
  if (Platform.OS === 'web') {
    _auth = getAuth(app);
  } else {
    // `getReactNativePersistence` is only present in the RN bundle of
    // firebase/auth — not in the public TypeScript surface, so resolve dynamically.
    const rnAuth = require('firebase/auth') as {
      getReactNativePersistence: (storage: typeof AsyncStorage) => unknown;
    };
    _auth = initializeAuth(app, {
      persistence: rnAuth.getReactNativePersistence(AsyncStorage) as never,
    });
  }
  return _auth;
}
