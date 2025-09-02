import { supabase } from './supabase';

/**
 * Upload a file to Supabase storage
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path within the bucket
 * @param {File} file - File to upload
 * @param {Object} options - Upload options
 * @returns {Promise<Object>} - Upload result
 */
export const uploadFile = async (bucket, path, file, options = {}) => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
        ...options
      });
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Upload a genetic data file
 * @param {string} userId - User ID
 * @param {File} file - File to upload
 * @returns {Promise<Object>} - Upload result with file path
 */
export const uploadGeneticFile = async (userId, file) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;
    
    const data = await uploadFile('genetic-data', fileName, file);
    
    return {
      ...data,
      path: fileName,
      url: getFileUrl('genetic-data', fileName)
    };
  } catch (error) {
    console.error('Error uploading genetic file:', error);
    throw new Error(`Failed to upload genetic file: ${error.message}`);
  }
};

/**
 * Get a public URL for a file
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path within the bucket
 * @returns {string} - Public URL
 */
export const getFileUrl = (bucket, path) => {
  const { data } = supabase.storage
    .from(bucket)
    .getPublicUrl(path);
  
  return data.publicUrl;
};

/**
 * Download a file
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path within the bucket
 * @returns {Promise<Blob>} - File blob
 */
export const downloadFile = async (bucket, path) => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .download(path);
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error('Error downloading file:', error);
    throw new Error(`Failed to download file: ${error.message}`);
  }
};

/**
 * List files in a bucket
 * @param {string} bucket - Storage bucket name
 * @param {string} path - Path within the bucket
 * @returns {Promise<Array>} - List of files
 */
export const listFiles = async (bucket, path = '') => {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .list(path);
    
    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.error('Error listing files:', error);
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

/**
 * Delete a file
 * @param {string} bucket - Storage bucket name
 * @param {string} path - File path within the bucket
 * @returns {Promise<void>}
 */
export const deleteFile = async (bucket, path) => {
  try {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting file:', error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Get user's genetic files
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - List of files
 */
export const getUserGeneticFiles = async (userId) => {
  try {
    const files = await listFiles('genetic-data', userId);
    
    return files.map(file => ({
      ...file,
      url: getFileUrl('genetic-data', `${userId}/${file.name}`)
    }));
  } catch (error) {
    console.error('Error getting user genetic files:', error);
    throw new Error(`Failed to get user genetic files: ${error.message}`);
  }
};

export default {
  uploadFile,
  uploadGeneticFile,
  getFileUrl,
  downloadFile,
  listFiles,
  deleteFile,
  getUserGeneticFiles
};

