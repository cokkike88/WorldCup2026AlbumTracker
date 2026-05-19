import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAXWtX8Omq8NTsKMky0M8ARmOb5KVtd7iQ",
  authDomain: "paniniworldcup26-c10d4.firebaseapp.com",
  projectId: "paniniworldcup26-c10d4",
  storageBucket: "paniniworldcup26-c10d4.firebasestorage.app",
  messagingSenderId: "552148514213",
  appId: "1:552148514213:web:a310118f0160ea4290244c",
  measurementId: "G-NLF131EY7X",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
