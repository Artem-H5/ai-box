'use client';
import { onAuthStateChanged } from 'firebase/auth';
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '@/firebase/auth';
import '@/i18n';

type AuthContextType = {
  user: import('firebase/auth').User | null;
  loading: boolean;
  currentUser: {
    emailVerified: boolean;
  };
  isAuth: boolean;
  setIsAuth: React.Dispatch<React.SetStateAction<boolean>>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<import('firebase/auth').User | null>(null);
  const [isAuth, setIsAuth] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && user.emailVerified) {
      console.log('reload USER useEffect: ', user);
      setIsAuth(true);
    } else {
      setIsAuth(false);
    }
  }, [user]);

  const currentUser = {
    emailVerified: user?.emailVerified ?? false,
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, currentUser, isAuth, setIsAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
