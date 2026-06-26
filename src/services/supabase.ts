// Supabase Client Initialization and Mock Mode Detector
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Check if keys are default or empty
export const isMockMode = 
  !supabaseUrl || 
  !supabaseAnonKey || 
  supabaseUrl.trim() === '' || 
  supabaseAnonKey.trim() === '' ||
  supabaseUrl.includes('your-project-id') || 
  supabaseAnonKey.includes('your-anon-key-here');

if (isMockMode) {
  console.warn(
    'VYLORA: [Mock Mode Active] Supabase environment variables are missing or default. ' +
    'The application will run using client-side simulated state (localStorage) with full functionality.'
  );
}

// Safely initialize client or return null placeholder if in mock mode
export const supabase = isMockMode
  ? (null as any)
  : createClient(supabaseUrl, supabaseAnonKey);
