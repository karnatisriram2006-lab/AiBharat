
'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  type User as FirebaseUser 
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';

interface User {
  uid: string;
  email: string | null;
  name: string | null;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<any>;
  signUp: (email: string, pass: string, name: string) => Promise<any>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const firebaseNotConfiguredError = () => Promise.reject(new Error("Firebase is not configured. Please add your Firebase project configuration to the .env file."));


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !db) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        console.log("Authenticated UID:", firebaseUser.uid);
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          console.log(`Auth: Found user document for UID: ${firebaseUser.uid}. Setting user state.`);
          setUser({ 
            uid: firebaseUser.uid, 
            email: firebaseUser.email, 
            name: userDoc.data().name 
          });
        } else {
            console.warn(`Auth: User document not found for authenticated user UID: ${firebaseUser.uid}.`);
            // This can happen if the user was created before the firestore document creation logic was in place
            // Or if the document was deleted. We can try to self-heal here.
            console.log("Auth: Starting self-healing process to create user document...");
            const newUserData = {
                name: firebaseUser.displayName || "Learner",
                email: firebaseUser.email,
                createdAt: new Date().toISOString(),
            };
            try {
              await setDoc(userDocRef, newUserData);
              console.log("Auth: Self-healing successful. User document created in Firestore.");
              setUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  name: newUserData.name
              });
            } catch (error) {
              console.error("Auth: CRITICAL - Self-healing failed. Could not create user document:", error);
              // If we can't create the doc, we should probably sign the user out
              // to avoid an inconsistent state.
              await firebaseSignOut(auth);
            }
        }
      } else {
        console.log("Auth: User is signed out.");
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = (email: string, pass: string) => {
    if (!auth) return firebaseNotConfiguredError();
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const signUp = async (email: string, pass: string, name: string) => {
    if (!auth || !db) return firebaseNotConfiguredError();
    const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
    const firebaseUser = userCredential.user;

    const userDocRef = doc(db, "users", firebaseUser.uid);
    
    console.log("SignUp successful for UID:", firebaseUser.uid);
    console.log("Creating user document at path:", `users/${firebaseUser.uid}`);

    try {
      await setDoc(userDocRef, {
          name: name,
          email: email,
          createdAt: new Date().toISOString(),
      });
      console.log("User document created successfully on signup.");
    } catch(error) {
        console.error("Firestore error during user document creation:", error);
        // We might want to handle this more gracefully, e.g., by deleting the created user
        // to allow them to try signing up again. For now, we just log the error.
    }

    return userCredential;
  };

  const signOut = () => {
    if (!auth) return firebaseNotConfiguredError() as Promise<void>;
    return firebaseSignOut(auth);
  };
  
  const sendPasswordReset = (email: string) => {
    if (!auth) return firebaseNotConfiguredError();
    return sendPasswordResetEmail(auth, email);
  }

  const value = { user, loading, signIn, signUp, signOut, sendPasswordReset };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
