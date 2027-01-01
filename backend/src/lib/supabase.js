// Two ways into the database:
// - `supabase` acts as the person who is signed in. The database itself only shows it their rows (row-level security),
//   and their files live in a folder named after their id. Outside a signed-in request it refuses to work.
// - `admin` sees everyone. Only for accounts, sign-in, the passcode and the health check.
const { AsyncLocalStorage } = require('node:async_hooks')
const { createClient } = require('@supabase/supabase-js')

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
// Made to be public: on its own it can read nothing
const publicKey = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_VpdpSGhJYjHNZ95ZWZXqSg_WLJr3NjX'

const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
const admin = createClient(url, serviceKey || publicKey, { auth })
const authClient = () => createClient(url, publicKey, { auth }) // a new one each time, so two sign-ins can never mix

const people = new AsyncLocalStorage()
function currentUser() {
  const user = people.getStore()
  if (!user) throw new Error('Nobody is signed in.')
  return user
}

// Runs fn with `supabase` acting as this person. user: { id, email, is_owner, whatsapp }
const actAs = (user, token, fn) => people.run({ ...user, db: createClient(url, publicKey, { accessToken: async () => token }) }, fn)

const supabase = {
  from: (table) => currentUser().db.from(table),
  storage: {
    from(bucket) {
      const { id, db } = currentUser(), files = db.storage.from(bucket), mine = (path) => `${id}/${path}`
      return {
        list: (folder, ...rest) => files.list(folder ? mine(folder) : id, ...rest),
        download: (path) => files.download(mine(path)),
        upload: (path, ...rest) => files.upload(mine(path), ...rest),
        copy: (from, to) => files.copy(mine(from), mine(to)),
        remove: (paths) => files.remove(paths.map(mine)),
        createSignedUrls: (paths, ...rest) => files.createSignedUrls(paths.map(mine), ...rest),
      }
    },
  },
}

const keyKind = serviceKey ? 'service' : 'public' // shown by /api/health

module.exports = { supabase, admin, authClient, actAs, currentUser, keyKind }
