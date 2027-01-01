// Production: the backend runs as a Vercel function on the same domain, so calls go to /api/...
// Local dev: Vite passes /api on to the Express server (see vite.config.js), so the sign-in cookie works there too.
export const API_URL = ''

// All data goes through the backend: the browser never talks to the database itself.
// Returns the parsed JSON (null for an empty reply) or throws with the server's message.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}/api/${path}`, {
    method,
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  })
  const data = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) throw Object.assign(new Error(data?.error || `Server error ${res.status}`), { status: res.status })
  return data
}
