import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) await ensureProfile(u);
      setLoading(false);
    });
  }, []);

  async function ensureProfile(u) {
    const ref = doc(db, 'users', u.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        email: u.email,
        name: u.displayName || u.email?.split('@')[0] || 'You',
        photoURL: u.photoURL || null,
        reminderEmail: u.email,
        remindersActive: true,
        createdAt: serverTimestamp()
      });
    }
  }

  const value = {
    user,
    loading,
    loginGoogle: () => signInWithPopup(auth, googleProvider),
    loginEmail: (email, pw) => signInWithEmailAndPassword(auth, email, pw),
    registerEmail: async (email, pw, name) => {
      const cred = await createUserWithEmailAndPassword(auth, email, pw);
      if (name) await updateProfile(cred.user, { displayName: name });
      return cred;
    },
    logout: () => signOut(auth)
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
