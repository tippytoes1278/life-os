// Production: the backend runs as a Vercel function on the same domain, so calls go to /api/...
// Local dev: point at the Express server (VITE_API_URL or localhost:3001).
export const API_URL = import.meta.env.DEV
  ? (import.meta.env.VITE_API_URL || 'http://localhost:3001')
  : ''
