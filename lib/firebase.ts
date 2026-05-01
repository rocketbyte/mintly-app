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

if (!firebaseConfig.apiKey || !firebaseConfig.projectId || !firebaseConfig.appId) {
  console.warn(
    '[firebase] EXPO_PUBLIC_FIREBASE_* env vars are missing. Auth calls will fail until these are set in .env.'
  );
}

const app: FirebaseApp = getApps()[0] ?? initializeApp(firebaseConfig);

// On native, persist the session in AsyncStorage. On web, the SDK uses indexedDB by default.
// `getReactNativePersistence` is only present in the RN bundle of firebase/auth — it is not
// in the public TypeScript surface, so we resolve it dynamically to keep types clean.
let auth: Auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  const rnAuth = require('firebase/auth') as {
    getReactNativePersistence: (storage: typeof AsyncStorage) => unknown;
  };
  auth = initializeAuth(app, {
    persistence: rnAuth.getReactNativePersistence(AsyncStorage) as never,
  });
}

export { app, auth };
