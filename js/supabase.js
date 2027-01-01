"use strict";

const SUPABASE_URL = "https://homgbchzdgbdnoitezyg.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vKTOqbgmLdtNA6jpqaBgqQ_BfDBJSwz";

if (!window.supabase) {
  console.error("Supabase library not loaded. Check CDN script.");
} else {
  const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
  );

  window.supabaseClient = supabaseClient;
}
