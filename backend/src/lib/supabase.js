const { createClient } = require('@supabase/supabase-js')

// On Vercel the frontend's VITE_ vars are also visible to the API function, so fall back to them.
// The anon key works while RLS is off (single-user app); set SUPABASE_SERVICE_ROLE_KEY to prefer it.
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(url, key)

module.exports = { supabase }
