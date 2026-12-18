export const read = (key, fallback) => { try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; } catch { return fallback; } };
export const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
export const seed = (key, fallback) => { const existing = read(key, null); if (existing === null) write(key, fallback); return existing ?? fallback; };
export const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
