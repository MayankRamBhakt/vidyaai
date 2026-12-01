// Expo only inlines process.env.EXPO_PUBLIC_* when written out in full like this.
export const FIREBASE = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};
export const AI_ENDPOINT = process.env.EXPO_PUBLIC_AI_ENDPOINT || '';
export const AI_TOKEN = process.env.EXPO_PUBLIC_AI_TOKEN || '';
export const TEACHER_PIN = process.env.EXPO_PUBLIC_TEACHER_PIN || '1234';
