// Whether this person has seen or waved away the practice day on this device
const KEY = 'toured'
export const toured = () => { try { return !!localStorage.getItem(KEY) } catch { return true } }
export function markToured() { try { localStorage.setItem(KEY, '1') } catch { /* private mode */ } }
