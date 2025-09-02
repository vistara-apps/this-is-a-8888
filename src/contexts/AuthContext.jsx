import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, getUserProfile, updateUserCredits, getUserCredits } from '../services/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [credits, setCredits] = useState(3); // Default free credits
  const [error, setError] = useState(null);

  // Initialize auth state
  useEffect(() => {
    const initAuth = async () => {
      setLoading(true);
      
      try {
        // Get current session
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        setSession(currentSession);
        
        if (currentSession?.user) {
          setUser(currentSession.user);
          
          // Fetch user profile
          try {
            const userProfile = await getUserProfile(currentSession.user.id);
            setProfile(userProfile);
          } catch (profileError) {
            console.error('Error fetching profile:', profileError);
          }
          
          // Fetch user credits
          try {
            const userCredits = await getUserCredits(currentSession.user.id);
            setCredits(userCredits.amount);
          } catch (creditsError) {
            console.error('Error fetching credits:', creditsError);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    // Set up auth state change listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      setSession(newSession);
      setUser(newSession?.user || null);
      
      if (newSession?.user) {
        try {
          const userProfile = await getUserProfile(newSession.user.id);
          setProfile(userProfile);
          
          const userCredits = await getUserCredits(newSession.user.id);
          setCredits(userCredits.amount);
        } catch (err) {
          console.error('Error fetching user data:', err);
        }
      } else {
        setProfile(null);
        setCredits(3); // Reset to default free credits
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Sign up with email and password
  const signUp = async (email, password, profileData = {}) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      
      if (error) throw error;
      
      // Create profile if sign up successful and user exists
      if (data?.user) {
        try {
          await supabase.from('profiles').insert([
            {
              id: data.user.id,
              email: data.user.email,
              ...profileData,
              created_at: new Date().toISOString(),
            },
          ]);
          
          // Initialize credits
          await updateUserCredits(data.user.id, 3);
        } catch (profileError) {
          console.error('Error creating profile:', profileError);
        }
      }
      
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Sign in with email and password
  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Sign out
  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUser(null);
      setSession(null);
      setProfile(null);
      setCredits(3);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Reset password
  const resetPassword = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      
      if (error) throw error;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update user profile
  const updateProfile = async (updates) => {
    try {
      if (!user) throw new Error('User not authenticated');
      
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);
      
      if (error) throw error;
      
      setProfile({ ...profile, ...updates });
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Update user credits
  const updateCredits = async (amount) => {
    try {
      if (!user) throw new Error('User not authenticated');
      
      await updateUserCredits(user.id, amount);
      setCredits(amount);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Add credits
  const addCredits = async (amount) => {
    try {
      if (!user) throw new Error('User not authenticated');
      
      const newAmount = credits + amount;
      await updateUserCredits(user.id, newAmount);
      setCredits(newAmount);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Use credits
  const useCredits = async (amount = 1) => {
    try {
      if (!user) throw new Error('User not authenticated');
      if (credits < amount) throw new Error('Insufficient credits');
      
      const newAmount = Math.max(0, credits - amount);
      await updateUserCredits(user.id, newAmount);
      setCredits(newAmount);
      return true;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // Clear error
  const clearError = () => {
    setError(null);
  };

  const value = {
    user,
    session,
    profile,
    credits,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
    updateCredits,
    addCredits,
    useCredits,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

