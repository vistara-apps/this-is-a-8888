import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables. Please check your .env file.');
}

export const supabase = createClient(
  supabaseUrl || 'https://your-project-url.supabase.co',
  supabaseAnonKey || 'your-anon-key'
);

// User Authentication
export const signUp = async (email, password) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  
  if (error) throw error;
  return data;
};

export const signIn = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  
  if (error) throw error;
  return data;
};

export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

export const resetPassword = async (email) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  
  if (error) throw error;
};

export const updatePassword = async (newPassword) => {
  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });
  
  if (error) throw error;
};

// User Profile
export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  
  if (error) throw error;
  return data;
};

export const updateUserProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId);
  
  if (error) throw error;
  return data;
};

// Credits Management
export const getUserCredits = async (userId) => {
  const { data, error } = await supabase
    .from('credits')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
    throw error;
  }
  
  // If no credit record exists, return default free credits
  return data || { user_id: userId, amount: 3, last_updated: new Date().toISOString() };
};

export const updateUserCredits = async (userId, amount) => {
  // First check if user has a credits record
  const { data: existingCredits } = await supabase
    .from('credits')
    .select('*')
    .eq('user_id', userId)
    .single();
  
  if (existingCredits) {
    // Update existing record
    const { data, error } = await supabase
      .from('credits')
      .update({ 
        amount: amount,
        last_updated: new Date().toISOString()
      })
      .eq('user_id', userId);
    
    if (error) throw error;
    return data;
  } else {
    // Create new record
    const { data, error } = await supabase
      .from('credits')
      .insert([{ 
        user_id: userId, 
        amount: amount,
        last_updated: new Date().toISOString()
      }]);
    
    if (error) throw error;
    return data;
  }
};

// Transaction History
export const saveTransaction = async (transaction) => {
  const { data, error } = await supabase
    .from('transactions')
    .insert([transaction]);
  
  if (error) throw error;
  return data;
};

export const getUserTransactions = async (userId) => {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

// Analysis Results
export const saveAnalysisResult = async (result) => {
  const { data, error } = await supabase
    .from('analysis_results')
    .insert([result]);
  
  if (error) throw error;
  return data;
};

export const getUserAnalysisResults = async (userId) => {
  const { data, error } = await supabase
    .from('analysis_results')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
};

export const getAnalysisResultById = async (resultId) => {
  const { data, error } = await supabase
    .from('analysis_results')
    .select('*')
    .eq('id', resultId)
    .single();
  
  if (error) throw error;
  return data;
};

// File Storage
export const uploadFile = async (userId, file) => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${userId}/${Date.now()}.${fileExt}`;
  
  const { data, error } = await supabase.storage
    .from('genetic-data')
    .upload(fileName, file, {
      cacheControl: '3600',
      upsert: false
    });
  
  if (error) throw error;
  return data;
};

export const getFileUrl = (path) => {
  const { data } = supabase.storage
    .from('genetic-data')
    .getPublicUrl(path);
  
  return data.publicUrl;
};

export const deleteFile = async (path) => {
  const { error } = await supabase.storage
    .from('genetic-data')
    .remove([path]);
  
  if (error) throw error;
};

