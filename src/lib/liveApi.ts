import { supabase } from './supabase';

export async function liveRequest<T>(action: string, options: { method?: 'GET' | 'POST'; body?: Record<string, unknown>; admin?: boolean } = {}) {
  const method = options.method || 'POST';
  const token = options.admin ? (await supabase.auth.getSession()).data.session?.access_token : null;
  const query = method === 'GET' ? `?action=${encodeURIComponent(action)}` : '';
  const response = await fetch(`/api/live${query}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: method === 'GET' ? undefined : JSON.stringify({ action, ...(options.body || {}) }),
    keepalive: action === 'listener-session',
  });
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Broadcast request failed.');
  return data as T;
}
