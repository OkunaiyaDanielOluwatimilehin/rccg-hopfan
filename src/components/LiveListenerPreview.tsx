import React from 'react';
import { CalendarDays, Pause, Play, Radio, Users, Volume2 } from 'lucide-react';
import { Broadcast } from '../types';

type Props = {
  broadcast: Broadcast | null;
  listenerCount: number;
  playing?: boolean;
  onToggle?: () => void;
  preview?: boolean;
};

export default function LiveListenerPreview({ broadcast, listenerCount, playing = false, onToggle, preview = false }: Props) {
  const button = <button type="button" onClick={onToggle} disabled={preview} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-black text-[#102238] shadow-lg shadow-black/15 disabled:cursor-default"><span className="grid h-7 w-7 place-items-center rounded-full bg-[#f7c85a]">{playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}</span>{playing ? 'Pause live audio' : 'Listen live'}</button>;
  return <div className="overflow-hidden rounded-[1.8rem] bg-[#102238] text-white shadow-2xl shadow-[#102238]/25">
    <div className="relative min-h-[28rem] overflow-hidden px-6 py-7 sm:px-9">
      <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#f7c85a]/20 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-xs font-black uppercase tracking-[.2em] text-[#f7c85a]"><img src="/Rccg_logo.png" alt="" className="h-7 w-7 object-contain" />RCCG HOPFAN</div><span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[.16em] ${broadcast ? 'bg-rose-500 text-white' : 'bg-white/10 text-white/70'}`}><span className={`h-1.5 w-1.5 rounded-full ${broadcast ? 'bg-white animate-pulse' : 'bg-white/60'}`} />{broadcast ? 'Live now' : 'Off air'}</span></div>
        {broadcast?.cover_image ? <img src={broadcast.cover_image} alt="" className="mt-8 h-36 w-full rounded-2xl object-cover opacity-80" /> : <div className="mt-10 grid h-28 place-items-center rounded-2xl border border-white/10 bg-white/5"><Radio className="h-10 w-10 text-[#f7c85a]" /></div>}
        <p className="mt-7 text-[10px] font-black uppercase tracking-[.22em] text-[#f7c85a]">{broadcast?.programme_type || 'Church live audio'}</p>
        <h2 className="mt-2 max-w-xl font-serif text-3xl leading-tight sm:text-4xl">{broadcast?.title || 'No live broadcast right now'}</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">{broadcast?.description || 'Our next live service will appear here. Check upcoming broadcasts below.'}</p>
        {broadcast ? <div className="mt-7 flex flex-wrap items-center gap-4">{button}<span className="inline-flex items-center gap-2 text-sm text-white/75"><Users className="h-4 w-4 text-[#f7c85a]" />{listenerCount} listening</span><span className="inline-flex items-center gap-2 text-sm text-white/75"><Volume2 className="h-4 w-4 text-[#f7c85a]" />Audio only</span></div> : null}
        <div className="mt-9 flex items-center gap-3 border-t border-white/10 pt-5 text-xs text-white/55"><CalendarDays className="h-4 w-4 text-[#f7c85a]" /><span>{broadcast ? 'Listening requires one tap to start audio.' : 'Come back when service begins.'}</span></div>
      </div>
    </div>
  </div>;
}
