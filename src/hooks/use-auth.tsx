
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
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUser({ 
            uid: firebaseUser.uid, 
            email: firebaseUser.email, 
            name: userDoc.data().name 
          });
        } else {
            // Self-healing: If user is authenticated but doc doesn't exist, create it.
            // This handles users who signed up before the setDoc logic was in place.
            console.warn(`User document not found for UID: ${firebaseUser.uid}. Creating it now.`);
            const newUserData = {
                name: firebaseUser.displayName || "Learner",
                email: firebaseUser.email,
                createdAt: new Date().toISOString(),
                cognitiveStabilityIndex: 0,
                role: "student"
            };
            try {
              await setDoc(userDocRef, newUserData);
              console.log("Self-healing: User document created successfully.");
              setUser({
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  name: newUserData.name
              });
            } catch (error) {
              console.error("Failed to create user document on-the-fly:", error);
              // Sign out the user if doc creation fails to prevent inconsistent state
              await firebaseSignOut(auth);
            }
        }
      } else {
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
          cognitiveStabilityIndex: 0,
          role: "student"
      });
      console.log("User document created successfully on signup.");
    } catch(error) {
        console.error("Firestore error during user document creation:", error);
        // This is a critical error, but we'll let the self-healing mechanism handle it on next login.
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
