import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://twxtkolgkdrcvjltagqd.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_IB3XN-YS-5GWcwbS47liAA_CfTcZoX4';

export const supabase = createClient(supabaseUrl, supabaseKey);
export const SUPABASE_PROJECT_URL = supabaseUrl;
