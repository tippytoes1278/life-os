// Whether today's chapter has been read on this device
const KEY = 'chapter_read'
export const chapterRead = (date) => { try { return localStorage.getItem(KEY) === date } catch { return false } }
export const markRead = (date) => { try { localStorage.setItem(KEY, date) } catch { /* private mode */ } }
