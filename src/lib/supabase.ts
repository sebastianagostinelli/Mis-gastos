import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://gwphocfwpahkkqpzcrip.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3cGhvY2Z3cGFoa2txcHpjcmlwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODI2MDE1OTksImV4cCI6MjA5ODE3NzU5OX0.fizGwowDeBNYwbsu7v4g4qY2E3ypyAu2V6LqNQwa2oU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
