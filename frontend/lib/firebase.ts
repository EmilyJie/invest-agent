import { initializeApp, getApps } from 'firebase/app';
import {
    getAuth,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    type Auth
} from 'firebase/auth';

// Firebase 配置
const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// 初始化 Firebase App（只初始化一次）
export const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// 獲取 Auth 實例
export const auth: Auth = getAuth(app);

// 認證方法
export const login = (email: string, password: string) =>
    signInWithEmailAndPassword(auth, email, password);

export const register = (email: string, password: string) =>
    createUserWithEmailAndPassword(auth, email, password);

export const logout = () => signOut(auth);
