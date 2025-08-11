import { supabaseService } from './supabaseService';

// Direct export of supabase service - no redundant layers
export { supabaseService as apiService } from './supabaseService';

// Export individual methods for convenience
export const {
  getSites,
  getTrees,
  getTreeById,
  getSiteById,
  getFilteredData,
  testConnection
} = supabaseService;