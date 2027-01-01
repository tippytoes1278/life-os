const { createClient } = require('@supabase/supabase-js')

// On Vercel the frontend's VITE_ vars are also visible to the API function, so fall back to them.
// The tables are locked (row-level security on, no policies), so only SUPABASE_SERVICE_ROLE_KEY can read them.
const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY

const supabase = createClient(url, key)

const keyKind = process.env.SUPABASE_SERVICE_ROLE_KEY ? 'service' : 'public' // shown by /api/health

module.exports = { supabase, keyKind }
