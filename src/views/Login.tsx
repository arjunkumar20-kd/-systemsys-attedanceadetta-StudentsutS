import React from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { GraduationCap, LogIn } from 'lucide-react';

export default function Login() {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user exists in Firestore, if not create a default student role for demo
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          name: user.displayName,
          email: user.email,
          role: 'student', // Default role
          createdAt: new Date().toISOString(),
          schoolId: 'demo-school' // Placeholder
        });
      }
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f5f2ed] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-black/5"
      >
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <GraduationCap size={32} />
          </div>
        </div>
        
        <h1 className="text-3xl font-serif font-medium text-stone-900 mb-2">Smart Attendance</h1>
        <p className="text-stone-500 mb-8">The modern SaaS platform for educational institutions.</p>
        
        <button
          onClick={handleLogin}
          className="w-full flex items-center justify-center gap-3 bg-stone-900 text-white py-4 rounded-2xl font-medium hover:bg-stone-800 transition-all active:scale-95"
        >
          <LogIn size={20} />
          Sign in with Google
        </button>
        
        <div className="mt-8 pt-8 border-t border-stone-100">
          <p className="text-xs text-stone-400 uppercase tracking-widest font-medium">
            Multi-Tenant • Real-Time • Secure
          </p>
        </div>
      </motion.div>
    </div>
  );
}
