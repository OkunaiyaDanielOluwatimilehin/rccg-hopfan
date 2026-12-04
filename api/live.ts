import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const dailyApiKey = (process.env.DAILY_API_KEY || '').trim();
const dailyDomain = (process.env.DAILY_DOMAIN || '').trim().replace(/\/$/, '');
const supabase = supabaseUrl && serviceRoleKey
  ? createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

const safeText = (value: unknown, max = 500) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const roomApi = 'https://api.daily.co/v1';

function send(res: any, status: number, body: unknown) {
  res.status(status).json(body);
}

async function admin(req: any) {
  if (!supabase) throw new Error('Supabase service role key is not configured.');
  const header = safeText(req.headers?.authorization);
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;
  const { data: authData, error: authError } = await supabase.auth.getUser(token);
  if (authError || !authData.user) return null;
  const { data: profile } = await supabase.from('profiles').select('id,role,full_name').eq('id', authData.user.id).maybeSingle();
  return profile?.role === 'admin' || profile?.role === 'media' ? { user: authData.user, profile } : null;
}

async function daily(path: string, init: RequestInit) {
  if (!dailyApiKey || !dailyDomain) throw new Error('Daily is not configured. Add DAILY_API_KEY and DAILY_DOMAIN on the server.');
  const response = await fetch(`${roomApi}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${dailyApiKey}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.info || payload?.error || `Daily request failed (${response.status}).`);
  return payload;
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 56) || 'broadcast';
}

function roomName(title: string) {
  return `hopfan-${slugify(title)}-${Date.now().toString(36)}`.slice(0, 80);
}

async function meetingToken(roomNameValue: string, role: 'broadcaster' | 'listener', userId?: string) {
  const exp = Math.floor(Date.now() / 1000) + (role === 'broadcaster' ? 4 * 60 * 60 : 2 * 60 * 60);
  const properties = role === 'broadcaster'
    ? { room_name: roomNameValue, exp, is_owner: true, user_id: userId, user_name: 'RCCG HOPFAN broadcaster', permissions: { canSend: ['audio'], canReceive: { base: true } } }
    : { room_name: roomNameValue, exp, user_name: 'Listener', permissions: { canSend: false, canReceive: { base: true } } };
  const payload = await daily('/meeting-tokens', { method: 'POST', body: JSON.stringify(properties) });
  return { token: payload.token, expires_at: new Date(exp * 1000).toISOString() };
}

export default async function handler(req: any, res: any) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (!supabase) return send(res, 500, { error: 'Supabase service role key is not configured.' });
  const action = safeText(req.query?.action || req.body?.action, 40);

  try {
    if (action === 'health') {
      const identity = await admin(req);
      if (!identity) return send(res, 403, { error: 'Admin or Media access required.' });
      return send(res, 200, {
        configured: {
          supabase_service_role: Boolean(serviceRoleKey),
          daily_api_key: Boolean(dailyApiKey),
          daily_domain: Boolean(dailyDomain),
        },
      });
    }

    if (action === 'token') {
      const broadcastId = safeText(req.query?.broadcast_id || req.body?.broadcast_id, 80);
      const role = safeText(req.query?.role || req.body?.role, 20);
      const { data: broadcast, error } = await supabase.from('broadcasts').select('id,status,daily_room_name,daily_room_url').eq('id', broadcastId).maybeSingle();
      if (error || !broadcast?.daily_room_name) return send(res, 404, { error: 'Broadcast not found.' });
      if (role === 'broadcaster') {
        const identity = await admin(req);
        if (!identity) return send(res, 403, { error: 'Admin or Media access required.' });
        if (['cancelled', 'ended'].includes(broadcast.status)) return send(res, 409, { error: 'This broadcast has ended.' });
        return send(res, 200, { room_url: broadcast.daily_room_url, ...(await meetingToken(broadcast.daily_room_name, 'broadcaster', identity.user.id)) });
      }
      if (broadcast.status !== 'live') return send(res, 409, { error: 'Broadcast is not live.' });
      return send(res, 200, { room_url: broadcast.daily_room_url, ...(await meetingToken(broadcast.daily_room_name, 'listener')) });
    }

    if (action === 'listener-session') {
      const broadcastId = safeText(req.body?.broadcast_id, 80);
      const sessionKey = safeText(req.body?.session_key, 100);
      const leaving = Boolean(req.body?.leaving);
      if (!broadcastId || !sessionKey) return send(res, 400, { error: 'Missing listener session.' });
      const { data: broadcast } = await supabase.from('broadcasts').select('id,status').eq('id', broadcastId).maybeSingle();
      if (!broadcast || broadcast.status !== 'live') return send(res, 409, { error: 'Broadcast is not live.' });
      const now = new Date().toISOString();
      const { error } = await supabase.from('broadcast_listener_sessions').upsert({ broadcast_id: broadcastId, session_key: sessionKey, last_seen_at: now, left_at: leaving ? now : null }, { onConflict: 'broadcast_id,session_key' });
      if (error) throw error;
      return send(res, 204, {});
    }

    if (action === 'public-status' && req.method === 'GET') {
      const safeFields = 'id,title,slug,description,programme_type,cover_image,scheduled_date,scheduled_start_time,timezone,expected_duration,status,started_at,ended_at,created_at,updated_at';
      const { data: live } = await supabase.from('broadcasts').select(safeFields).eq('status', 'live').order('started_at', { ascending: false }).limit(1).maybeSingle();
      const { data: upcoming } = await supabase.from('broadcasts').select('id,title,slug,description,programme_type,cover_image,scheduled_date,scheduled_start_time,timezone,expected_duration,status').in('status', ['scheduled', 'preparing']).order('scheduled_date').limit(4);
      const listenerCount = live ? (await supabase.from('broadcast_listener_sessions').select('*', { count: 'exact', head: true }).eq('broadcast_id', live.id).is('left_at', null).gte('last_seen_at', new Date(Date.now() - 90_000).toISOString())).count || 0 : 0;
      return send(res, 200, { live, upcoming: upcoming || [], listener_count: listenerCount });
    }

    const identity = await admin(req);
    if (!identity) return send(res, 403, { error: 'Admin or Media access required.' });

    if (action === 'create') {
      const title = safeText(req.body?.title, 180);
      if (!title) return send(res, 400, { error: 'Broadcast title is required.' });
      const status = ['draft', 'scheduled'].includes(safeText(req.body?.status, 20)) ? req.body.status : 'draft';
      const name = roomName(title);
      const dailyRoom = await daily('/rooms', { method: 'POST', body: JSON.stringify({ name, privacy: 'private', properties: { enable_screenshare: false, start_video_off: true, start_audio_off: true, enable_recording: 'off' } }) });
      const row = {
        title, slug: `${slugify(title)}-${Date.now().toString(36)}`, description: safeText(req.body?.description, 4000) || null,
        programme_type: safeText(req.body?.programme_type, 100) || 'Sunday Worship Service', cover_image: safeText(req.body?.cover_image, 2000) || null,
        scheduled_date: safeText(req.body?.scheduled_date, 10) || null, scheduled_start_time: safeText(req.body?.scheduled_start_time, 8) || null,
        expected_duration: Number(req.body?.expected_duration) || null, timezone: 'Africa/Lagos', status, daily_room_name: dailyRoom.name || name,
        daily_room_id: dailyRoom.id || null, daily_room_url: dailyRoom.url || `${dailyDomain}/${name}`, created_by: identity.user.id,
      };
      const { data, error } = await supabase.from('broadcasts').insert(row).select('*').single();
      if (error) { await daily(`/rooms/${encodeURIComponent(name)}`, { method: 'DELETE' }).catch(() => undefined); throw error; }
      await supabase.from('broadcast_history').insert({ broadcast_id: data.id, event_type: 'created', actor_id: identity.user.id, details: { status } });
      return send(res, 201, { broadcast: data });
    }

    const broadcastId = safeText(req.body?.broadcast_id, 80);
    const { data: broadcast } = await supabase.from('broadcasts').select('*').eq('id', broadcastId).maybeSingle();
    if (!broadcast) return send(res, 404, { error: 'Broadcast not found.' });

    if (action === 'transition') {
      const target = safeText(req.body?.status, 20);
      if (!['live', 'ended', 'cancelled', 'failed', 'scheduled'].includes(target)) return send(res, 400, { error: 'Invalid broadcast status.' });
      if (target === 'live' && broadcast.status === 'live') return send(res, 200, { broadcast });
      if (target === 'live' && ['ended', 'cancelled'].includes(broadcast.status)) return send(res, 409, { error: 'Ended broadcasts cannot go live.' });
      const changes: Record<string, unknown> = { status: target };
      if (target === 'live') changes.started_at = broadcast.started_at || new Date().toISOString();
      if (['ended', 'cancelled', 'failed'].includes(target)) changes.ended_at = new Date().toISOString();
      const { data, error } = await supabase.from('broadcasts').update(changes).eq('id', broadcastId).select('*').single();
      if (error) throw error;
      await supabase.from('broadcast_history').insert({ broadcast_id: broadcastId, event_type: target === 'live' ? 'started' : target, actor_id: identity.user.id });
      if (['ended', 'cancelled', 'failed'].includes(target) && broadcast.daily_room_name) {
        await daily(`/rooms/${encodeURIComponent(broadcast.daily_room_name)}`, { method: 'DELETE' }).catch(async (cause) => {
          await supabase!.from('broadcast_errors').insert({ broadcast_id: broadcastId, source: 'server', message: `Daily room cleanup failed: ${cause.message}` });
        });
      }
      return send(res, 200, { broadcast: data });
    }

    if (action === 'stats') {
      const since = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();
      const [{ count: listeners }, { data: completed }, { data: history }] = await Promise.all([
        supabase.from('broadcast_listener_sessions').select('*', { count: 'exact', head: true }).eq('broadcast_id', broadcastId).is('left_at', null).gte('last_seen_at', new Date(Date.now() - 90_000).toISOString()),
        supabase.from('broadcasts').select('started_at,ended_at').not('started_at', 'is', null).gte('started_at', since),
        supabase.from('broadcast_history').select('event_type,created_at').eq('broadcast_id', broadcastId).order('created_at', { ascending: false }).limit(12),
      ]);
      const minutes = (completed || []).reduce((sum: number, item: any) => sum + (item.ended_at ? Math.max(0, new Date(item.ended_at).getTime() - new Date(item.started_at).getTime()) / 60000 : 0), 0);
      return send(res, 200, { listener_count: listeners || 0, monthly_broadcast_minutes: Math.round(minutes), history: history || [] });
    }
    return send(res, 400, { error: 'Unknown action.' });
  } catch (error: any) {
    console.error('Live broadcast API error:', error);
    return send(res, 500, { error: error?.message || 'Live broadcast request failed.' });
  }
}
