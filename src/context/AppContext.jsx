import { createContext, useContext, useEffect, useState } from 'react';
import { read, write, seed } from '../utils/storage';
import { initialData } from '../data/seed';
const Ctx = createContext(null);
const normalizeEmail = email => email.trim().toLowerCase();
function requireSecureCrypto() {
    if (!globalThis.isSecureContext || !globalThis.crypto?.subtle) {
        throw new Error('Authentication requires a secure browser context. Open this app at http://localhost or use its HTTPS URL.');
    }
}
function createId() {
    if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return [...crypto.getRandomValues(new Uint8Array(16))].map(byte => byte.toString(16).padStart(2, '0')).join('');
}
async function derivePassword(password, salt) {
    requireSecureCrypto();
    const enc = new TextEncoder();
    const material = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode(salt), iterations: 120000, hash: 'SHA-256' }, material, 256);
    return [...new Uint8Array(bits)].map(x => x.toString(16).padStart(2, '0')).join('');
}
export function AppProvider({ children }) {
    const [user, setUser] = useState(() => read('aa_session', null));
    const [db, setDb] = useState(() => Object.fromEntries(Object.entries(initialData).map(([k, v]) => [k, seed(`aa_${k}`, v)])));
    const [theme, setTheme] = useState(() => read('aa_theme', 'light'));
    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        write('aa_theme', theme);
    }, [theme]);
    useEffect(() => { if (user) write('aa_session', user); else localStorage.removeItem('aa_session') }, [user]);
    const update = (key, rows) => { setDb(prev => ({ ...prev, [key]: rows })); write(`aa_${key}`, rows) };
    const login = async (email, password) => {
        if (!/^\S+@\S+\.\S+$/.test(email) || !password) return 'Enter a valid email and password.';
        const account = read('aa_accounts', []).find(a => a.email === normalizeEmail(email));
        if (!account) return 'No account found. Please create an account first.';
        if (await derivePassword(password, account.salt) !== account.passwordHash) return 'Incorrect email or password.';
        setUser({ id: account.id, name: account.name, email: account.email, signedInAt: new Date().toISOString() }); return null;
    };
    const signup = async (name, email, password) => {
        if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email) || password.length < 8) return 'Enter your name, a valid email, and a password with at least 8 characters.';
        requireSecureCrypto();
        const accounts = read('aa_accounts', []), normalized = normalizeEmail(email);
        if (accounts.some(a => a.email === normalized)) return 'An account with this email already exists.';
        const salt = createId(), passwordHash = await derivePassword(password, salt);
        const account = { id: createId(), name: name.trim(), email: normalized, salt, passwordHash, createdAt: new Date().toISOString() };
        write('aa_accounts', [...accounts, account]); setUser({ id: account.id, name: account.name, email: account.email, signedInAt: new Date().toISOString() }); return null;
    };
    const logout = () => setUser(null);
    const updateProfile = changes => { if (!user) return; const next = { ...user, ...changes }; setUser(next); write('aa_accounts', read('aa_accounts', []).map(a => a.id === user.id ? { ...a, name: next.name, email: next.email } : a)) };
    return <Ctx.Provider value={{ user, db, update, login, signup, logout, updateProfile, theme, setTheme }}>{children}</Ctx.Provider>;
}
export const useApp = () => useContext(Ctx);
