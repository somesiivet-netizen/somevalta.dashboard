import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://etodgwhcnugulpnwutgy.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0b2Rnd2hjbnVndWxwbnd1dGd5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjExNDY1MTUsImV4cCI6MjA3NjcyMjUxNX0.VlPS3GuCxKtPab_8nXWZzFBDK0ZOf8mcGbFe3xO6wW4';

const customSupabaseClient = createClient(supabaseUrl, supabaseAnonKey);

export default customSupabaseClient;

export { 
    customSupabaseClient,
    customSupabaseClient as supabase,
};
