'use client';

import { useState, useEffect, createContext, useContext, ReactNode, useCallback } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import type { DocumentData } from 'firebase/firestore';

interface AppUser extends DocumentData {
  id?: string;
  uid?: string;
  firstName: string;
  lastName: string;
  email: string;
  planId?: string;
  role?: 'user' | 'admin';
  favorites?: string[];
}

interface AuthContextType {
  user: FirebaseUser | null;
  userData: AppUser | null;
  isAdmin: boolean;
  loading: boolean;
  /** true once onAuthStateChanged fires (Firebase Auth resolved, may still be fetching Firestore userData) */
  authResolved: boolean;
  syncSession: (forceUser?: FirebaseUser) => Promise<boolean>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  userData: null,
  isAdmin: false,
  loading: true,
  authResolved: false,
  syncSession: async () => false,
});

export const AuthContextProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setLocalUserData] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  // authResolved = Firebase Auth onAuthStateChanged has fired at least once
  const [authResolved, setAuthResolved] = useState(false);

  const syncSession = useCallback(async (forceUser?: FirebaseUser) => {
    const currentUser = forceUser || auth.currentUser;
    if (currentUser) {
      try {
        const token = await currentUser.getIdToken();
        document.cookie = `session=${token}; path=/; max-age=432000; SameSite=Lax;`;
        
        const res = await fetch('/api/auth/session-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token }),
        });
        
        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            console.warn("AuthContext: Session login API non-200 response, using cookie fallback", errData);
        }
        return true;
      } catch (e) {
        console.warn("AuthContext: Session sync network fallback", e);
        return true;
      }
    }
    return true;
  }, []);

  useEffect(() => {
    let userDocUnsubscribe: (() => void) | null = null;

    const authUnsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      // Firebase Auth has resolved — mark authResolved immediately
      setAuthResolved(true);

      // Clean up previous user doc listener
      if (userDocUnsubscribe) {
        userDocUnsubscribe();
        userDocUnsubscribe = null;
      }

      if (firebaseUser) {
        setUser(firebaseUser);
        syncSession(firebaseUser);

        // Use real-time listener so role updates propagate instantly
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        let firstSnapshot = true;

        userDocUnsubscribe = onSnapshot(
          userDocRef,
          (snap) => {
            const names = firebaseUser.displayName?.split(' ') || ['User', ''];
            if (snap.exists()) {
              const data = snap.data();
              setLocalUserData({
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                firstName: data.firstName || names[0] || 'User',
                lastName: data.lastName || names.slice(1).join(' ') || '',
                email: data.email || firebaseUser.email || '',
                role: (data.role as 'user' | 'admin') || 'user',
                planId: data.planId || 'free',
                ...data,
              } as AppUser);
            } else {
              // Document doesn't exist — use Firebase Auth info as fallback
              setLocalUserData({
                id: firebaseUser.uid,
                uid: firebaseUser.uid,
                firstName: names[0] || 'User',
                lastName: names.slice(1).join(' ') || '',
                email: firebaseUser.email || '',
                role: 'user',
                planId: 'free',
              });
            }
            if (firstSnapshot) {
              firstSnapshot = false;
              setLoading(false);
            }
          },
          (error) => {
            console.error('AuthContext: Firestore onSnapshot error:', error);
            const names = firebaseUser.displayName?.split(' ') || ['User', ''];
            setLocalUserData({
              id: firebaseUser.uid,
              uid: firebaseUser.uid,
              firstName: names[0] || 'User',
              lastName: names.slice(1).join(' ') || '',
              email: firebaseUser.email || '',
              role: 'user',
              planId: 'free',
            });
            setLoading(false);
          }
        );
      } else {
        setUser(null);
        setLocalUserData(null);
        setLoading(false);
        document.cookie = 'session=; path=/; max-age=0;';
        fetch('/api/auth/session-logout', { method: 'POST' }).catch(() => {});
      }
    });

    return () => {
      authUnsubscribe();
      if (userDocUnsubscribe) userDocUnsubscribe();
    };
  }, [syncSession]);
  
  const isAdmin = userData?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, userData, isAdmin, loading, authResolved, syncSession }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
