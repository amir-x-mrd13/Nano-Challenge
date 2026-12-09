// Nano Challenge Supabase browser client. Publishable key is safe for browser use.
const SUPABASE_URL = 'https://tycjxyyeifcqsmvalzti.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_3B_6cQVlfRFzv7WiZy1uow_T_wZB94U';
if (window.supabase?.createClient) {
  window.nanoSupabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
}
