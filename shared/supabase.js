// Supabase client for Nano Challenge. Publishable keys are intended for browser use.
// Never place a service_role/secret key in this file.
const SUPABASE_URL = 'https://tycjxyyeifcqsmvalzti.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_3B_6cQVlfRFzv7WiZy1uow_T_wZB94U';
window.nanoSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
