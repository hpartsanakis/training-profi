const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
export const supabaseConfigured = Boolean(url && anonKey && !url.includes('DEIN-PROJEKT'))
const SESSION_KEY = 'training-profi-supabase-session'
export type CloudSession = { access_token: string; refresh_token: string; expires_at?: number; user: { id: string; email?: string } }
export const getCloudSession = (): CloudSession | null => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null') as CloudSession | null } catch { return null } }
const save = (session: CloudSession | null) => session ? localStorage.setItem(SESSION_KEY, JSON.stringify(session)) : localStorage.removeItem(SESSION_KEY)
const headers = (token?: string) => ({ apikey: anonKey || '', 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) })
async function authRequest(path: string, body: unknown) { const r = await fetch(`${url}/auth/v1/${path}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }); const d = await r.json(); if (!r.ok) throw new Error(d.msg || d.error_description || d.message || 'Cloud-Anfrage fehlgeschlagen'); return d }
const normalize = (d: Record<string, unknown>) => ({ ...d, expires_at: Math.floor(Date.now() / 1000) + Number(d.expires_in || 3600) }) as CloudSession
export async function signIn(email: string, password: string) { const s = normalize(await authRequest('token?grant_type=password', { email, password })); save(s); return s }
export async function signUp(email: string, password: string) { const d = await authRequest('signup', { email, password }); if (d.access_token) { const s = normalize(d); save(s); return s } return null }
export async function sendMagicLink(email: string) { await authRequest('otp', { email, create_user: true }) }
export async function sendPasswordReset(email: string) { await authRequest('recover', { email }) }
export async function refreshCloudSession(session: CloudSession) { if (!session.refresh_token) return session; const s = normalize(await authRequest('token?grant_type=refresh_token', { refresh_token: session.refresh_token })); save(s); return s }
export async function ensureFreshSession(session: CloudSession) { return session.expires_at && session.expires_at - Math.floor(Date.now() / 1000) < 120 ? refreshCloudSession(session) : session }
export function signOut() { save(null) }
export async function cloudUpsert(table: string, userId: string, payload: unknown, token: string) { const r = await fetch(`${url}/rest/v1/${table}?on_conflict=user_id`, { method: 'POST', headers: { ...headers(token), Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: userId, payload, updated_at: new Date().toISOString() }) }); if (!r.ok) throw new Error(await r.text()) }
export async function cloudRead(table: string, userId: string, token: string) { const r = await fetch(`${url}/rest/v1/${table}?user_id=eq.${encodeURIComponent(userId)}&select=payload,updated_at`, { headers: headers(token) }); if (!r.ok) throw new Error(await r.text()); const rows = await r.json() as Array<{ payload: unknown; updated_at: string }>; return rows[0] || null }
