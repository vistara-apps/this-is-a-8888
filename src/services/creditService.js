import { supabase } from './supabase';

/**
 * Get user's credit balance
 * @param {string} userId - User ID
 * @returns {Promise<number>} - Credit balance
 */
export const getUserCredits = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('credits')
      .select('amount')
      .eq('user_id', userId)
      .single();
    
    if (error) {
      // If no record exists, return default free credits
      if (error.code === 'PGRST116') {
        return 3; // Default free credits
      }
      throw error;
    }
    
    return data?.amount || 0;
  } catch (error) {
    console.error('Error fetching user credits:', error);
    throw new Error('Failed to fetch credit balance');
  }
};

/**
 * Add credits to user's account
 * @param {string} userId - User ID
 * @param {number} amount - Amount of credits to add
 * @returns {Promise<number>} - New credit balance
 */
export const addCredits = async (userId, amount) => {
  try {
    // First check if user has a credits record
    const { data: existingCredits } = await supabase
      .from('credits')
      .select('amount')
      .eq('user_id', userId)
      .single();
    
    let newAmount = amount;
    
    if (existingCredits) {
      // Update existing record
      newAmount = existingCredits.amount + amount;
      const { error } = await supabase
        .from('credits')
        .update({ 
          amount: newAmount,
          last_updated: new Date().toISOString()
        })
        .eq('user_id', userId);
      
      if (error) throw error;
    } else {
      // Create new record
      const { error } = await supabase
        .from('credits')
        .insert([{ 
          user_id: userId, 
          amount: amount,
          last_updated: new Date().toISOString()
        }]);
      
      if (error) throw error;
    }
    
    // Record the transaction
    await recordCreditTransaction(userId, 'purchase', amount, newAmount);
    
    return newAmount;
  } catch (error) {
    console.error('Error adding credits:', error);
    throw new Error('Failed to add credits');
  }
};

/**
 * Use credits from user's account
 * @param {string} userId - User ID
 * @param {number} amount - Amount of credits to use
 * @returns {Promise<number>} - New credit balance
 */
export const useCredits = async (userId, amount = 1) => {
  try {
    // Get current credit balance
    const currentCredits = await getUserCredits(userId);
    
    // Check if user has enough credits
    if (currentCredits < amount) {
      throw new Error('Insufficient credits');
    }
    
    // Calculate new balance
    const newAmount = currentCredits - amount;
    
    // Update credits record
    const { error } = await supabase
      .from('credits')
      .update({ 
        amount: newAmount,
        last_updated: new Date().toISOString()
      })
      .eq('user_id', userId);
    
    if (error) throw error;
    
    // Record the transaction
    await recordCreditTransaction(userId, 'usage', -amount, newAmount);
    
    return newAmount;
  } catch (error) {
    console.error('Error using credits:', error);
    throw new Error('Failed to use credits');
  }
};

/**
 * Record a credit transaction
 * @param {string} userId - User ID
 * @param {string} type - Transaction type ('purchase' or 'usage')
 * @param {number} amount - Transaction amount (positive for purchase, negative for usage)
 * @param {number} newBalance - New credit balance after transaction
 * @returns {Promise<void>}
 */
export const recordCreditTransaction = async (userId, type, amount, newBalance) => {
  try {
    const { error } = await supabase
      .from('credit_transactions')
      .insert([{
        user_id: userId,
        type,
        amount,
        balance: newBalance,
        created_at: new Date().toISOString()
      }]);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error recording credit transaction:', error);
    // Don't throw here to prevent blocking the main operation
  }
};

/**
 * Get user's credit transaction history
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Transaction history
 */
export const getCreditTransactionHistory = async (userId, options = {}) => {
  const { limit = 10, page = 1, type = null } = options;
  
  try {
    let query = supabase
      .from('credit_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1);
    
    // Filter by type if specified
    if (type) {
      query = query.eq('type', type);
    }
    
    const { data, error } = await query;
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error fetching credit transactions:', error);
    throw new Error('Failed to fetch transaction history');
  }
};

export default {
  getUserCredits,
  addCredits,
  useCredits,
  recordCreditTransaction,
  getCreditTransactionHistory
};

