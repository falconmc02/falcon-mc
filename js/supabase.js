const SUPABASE_URL = "https://homgbchzdgbdnoitezyg.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_vKTOqbgmLdtNA6jpqaBgqQ_BfDBJSwz
";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
