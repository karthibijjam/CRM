import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://kvpmedhjuqdvkgyrbtrv.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_6OIxUTKUV7oiJacz5Eb1sA_BItmwWCr';

export const supabase = createClient(supabaseUrl, supabaseKey);
export const SUPABASE_PROJECT_URL = supabaseUrl;
