import React, { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus, Radio, Users, X } from 'lucide-react';
import { Broadcast } from '../../types';
import { supabase } from '../../lib/supabase';
import { liveRequest } from '../../lib/liveApi';

const programmeTypes = ['Sunday Worship Service', 'Monday Programme', 'Wednesday Programme', 'Special Programme', 'Other'];
const emptyForm = { title: '', description: '', programme_type: programmeTypes[0], scheduled_date: '', scheduled_start_time: '', expected_duration: '120', status: 'scheduled' };

export default function Broadcasts() {
  const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [creating, setCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [setupStatus, setSetupStatus] = useState<'checking' | 'ready' | 'missing'>('checking');
  const load = async () => {
    const { data, error: loadError } = await supabase.from('broadcasts').select('*').order('created_at', { ascending: false });
    if (loadError) setError(loadError.message); else setBroadcasts((data || []) as Broadcast[]);
  };
  useEffect(() => { load(); liveRequest<any>('health', { admin: true }).then((data) => {
    setSetupStatus(data.configured.daily_api_key && data.configured.daily_domain && data.configured.supabase_service_role ? 'ready' : 'missing');
  }).catch(() => setSetupStatus('missing')); }, []);
  const create = async (event: FormEvent) => {
    event.preventDefault(); setCreating(true); setError(''); setFormError('');
    try { await liveRequest('create', { admin: true, body: { ...form, expected_duration: Number(form.expected_duration) } }); setForm(emptyForm); setShowForm(false); await load(); }
    catch (cause: any) { const message = cause.message || 'Could not create broadcast.'; setError(message); setFormError(message); } finally { setCreating(false); }
  };
  const totals = { live: broadcasts.filter((item) => item.status === 'live').length, upcoming: broadcasts.filter((item) => ['scheduled', 'preparing'].includes(item.status)).length, ended: broadcasts.filter((item) => item.status === 'ended').length };
  return <div className="p-5 sm:p-8 max-w-7xl mx-auto">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-xs font-bold tracking-[.2em] uppercase text-accent">Ministry tools</p><h1 className="font-serif text-4xl text-primary">Live broadcasts</h1><p className="mt-2 text-stone-600">Create rooms. Schedule services. Open control room.</p></div><button onClick={() => { setFormError(''); setShowForm(true); }} className="inline-flex items-center justify-center gap-2 bg-primary px-5 py-3 font-bold text-white"><Plus className="h-5 w-5"/>New broadcast</button></div>
    {setupStatus === 'missing' && <p className="mt-5 border border-amber-200 bg-amber-50 p-3 text-amber-900">Live server setup missing. Add `DAILY_API_KEY`, `DAILY_DOMAIN`, and `SUPABASE_SERVICE_ROLE_KEY` in Vercel, then redeploy.</p>}
    {error && <p className="mt-5 border border-rose-200 bg-rose-50 p-3 text-rose-700">{error}</p>}
    <div className="mt-7 grid gap-4 sm:grid-cols-3">{[['Live now', totals.live, Radio], ['Upcoming', totals.upcoming, CalendarDays], ['Completed', totals.ended, Users]].map(([label, value, Icon]: any) => <div key={label} className="border border-stone-200 bg-white p-5"><Icon className="h-5 w-5 text-accent"/><p className="mt-4 text-3xl font-bold text-primary">{value}</p><p className="text-sm text-stone-500">{label}</p></div>)}</div>
    <div className="mt-8 overflow-hidden border border-stone-200 bg-white"><div className="border-b border-stone-200 px-5 py-4 font-bold text-primary">Broadcast management</div>{broadcasts.length === 0 ? <p className="p-8 text-stone-500">No broadcasts yet.</p> : <div className="divide-y divide-stone-100">{broadcasts.map((item) => <div key={item.id} className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between"><div><div className="flex items-center gap-2"><h2 className="font-bold text-primary">{item.title}</h2><span className={`px-2 py-1 text-[10px] font-bold uppercase ${item.status === 'live' ? 'bg-rose-600 text-white' : 'bg-stone-100 text-stone-600'}`}>{item.status}</span></div><p className="mt-1 text-sm text-stone-500">{item.programme_type} · {item.scheduled_date || 'No date'} {item.scheduled_start_time || ''} WAT</p></div><Link className="inline-flex justify-center border border-primary px-4 py-2 text-sm font-bold text-primary" to={`/admin/broadcasts/${item.id}/control`}>Open control room</Link></div>)}</div>}</div>
    {showForm && <div className="fixed inset-0 z-[100] grid place-items-center bg-black/50 p-4"><form onSubmit={create} className="max-h-[95vh] w-full max-w-xl overflow-auto bg-white p-6"><div className="flex items-center justify-between"><h2 className="font-serif text-2xl text-primary">New broadcast</h2><button type="button" onClick={() => setShowForm(false)}><X/></button></div>{formError && <p className="mt-5 border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{formError}</p>}{setupStatus === 'missing' && <p className="mt-5 border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">Cannot create room until Daily server setup finishes. Deploy `api/live.ts` and add Daily keys.</p>}<div className="mt-5 grid gap-4"><input required className="admin-input" placeholder="Broadcast title" value={form.title} onChange={(e) => setForm({...form, title:e.target.value})}/><textarea className="admin-input min-h-24" placeholder="Description" value={form.description} onChange={(e) => setForm({...form, description:e.target.value})}/><select className="admin-input" value={form.programme_type} onChange={(e) => setForm({...form, programme_type:e.target.value})}>{programmeTypes.map((type) => <option key={type}>{type}</option>)}</select><div className="grid grid-cols-2 gap-4"><input className="admin-input" type="date" value={form.scheduled_date} onChange={(e) => setForm({...form, scheduled_date:e.target.value})}/><input className="admin-input" type="time" value={form.scheduled_start_time} onChange={(e) => setForm({...form, scheduled_start_time:e.target.value})}/></div><input className="admin-input" type="number" min="1" max="1440" value={form.expected_duration} onChange={(e) => setForm({...form, expected_duration:e.target.value})} placeholder="Expected minutes"/><select className="admin-input" value={form.status} onChange={(e) => setForm({...form, status:e.target.value})}><option value="scheduled">Schedule</option><option value="draft">Save draft</option></select><button disabled={creating || setupStatus !== 'ready'} className="bg-primary p-3 font-bold text-white disabled:opacity-50">{setupStatus === 'checking' ? 'Checking server setup...' : creating ? 'Creating secure room...' : setupStatus === 'missing' ? 'Daily setup required' : 'Create broadcast'}</button></div></form></div>}
  </div>;
}
