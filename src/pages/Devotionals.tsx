import { BookOpen, CalendarDays, ExternalLink, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import type { ReactNode } from 'react';
import { useDevotionals, type RssDevotional } from '../hooks/useDevotionals';
import { plainText } from '../lib/devotionalReader';

const officialPortal = 'https://rccg.org';
const dateLabel = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? 'Open Heavens Daily Devotional' : new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(parsed);
};
function ReaderLink({ item, children, className }: { item: RssDevotional; children: ReactNode; className?: string }) {
  return <Link to={`/devotional/${item.slug}`} className={className}>{children}</Link>;
}
function Skeleton() {
  return <div className="animate-pulse space-y-8"><div className="h-[25rem] bg-white border border-stone-200" /><div className="grid md:grid-cols-3 gap-6">{[1, 2, 3].map((item) => <div key={item} className="h-56 bg-white border border-stone-200" />)}</div></div>;
}

export default function Devotionals() {
  const { todaysDevotional, recentDevotionals, loading, unavailable } = useDevotionals();
  return <div className="min-h-screen bg-cream pt-24 sm:pt-32 pb-20"><Seo title="Open Heavens Devotional | RCCG HOPFAN" description="Read today's Open Heavens Daily Devotional." path="/devotionals" /><div className="w-full px-4 sm:px-8 md:px-16 max-w-7xl mx-auto">
    <header className="mb-12 sm:mb-16 max-w-4xl"><span className="inline-flex items-center gap-2 bg-accent/10 text-primary px-4 py-2 text-[10px] font-bold uppercase tracking-[0.2em]"><Sparkles className="w-4 h-4 text-accent" /> Daily Word</span><h1 className="mt-6 text-5xl sm:text-6xl md:text-8xl font-serif font-bold tracking-tight leading-none text-primary">Open <span className="text-accent italic">Heavens</span></h1><p className="mt-6 text-lg sm:text-xl text-stone-500 font-light leading-relaxed">Reflect on God's word with RCCG's daily devotional.</p></header>
    {loading ? <Skeleton /> : unavailable || !todaysDevotional ? <section className="bg-white border border-stone-200 p-8 sm:p-14 text-center max-w-3xl mx-auto"><BookOpen className="w-12 h-12 mx-auto text-accent mb-6" /><h2 className="text-3xl font-serif font-bold text-primary">Today’s word awaits you</h2><p className="mt-4 text-stone-500 leading-relaxed">Open Heavens feed unavailable right now. Continue reading on official RCCG portal.</p><a href={officialPortal} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex items-center gap-2 bg-primary px-6 py-4 text-white text-xs font-bold uppercase tracking-widest hover:bg-primary/90"><ExternalLink className="w-4 h-4" /> Read today’s devotional</a></section> : <>
      <ReaderLink item={todaysDevotional} className="group block bg-primary text-white overflow-hidden border border-primary hover:shadow-2xl transition-shadow"><div className="p-8 sm:p-12 lg:p-16 grid lg:grid-cols-[1fr_auto] gap-10 items-end"><div><div className="flex flex-wrap gap-3 items-center text-accent text-[10px] font-bold uppercase tracking-[0.2em]"><span>Featured Devotional</span><span className="w-1 h-1 bg-accent rounded-full" /><span>{dateLabel(todaysDevotional.pubDate)}</span></div><h2 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-serif font-bold leading-tight group-hover:text-accent transition-colors">{todaysDevotional.title}</h2><p className="mt-6 max-w-3xl text-stone-300 leading-relaxed text-lg">{plainText(todaysDevotional.content || todaysDevotional.description).slice(0, 240)}…</p></div><span className="inline-flex items-center gap-2 bg-accent px-6 py-4 text-xs font-bold uppercase tracking-widest text-white group-hover:bg-white group-hover:text-primary transition-colors">Read devotional <BookOpen className="w-4 h-4" /></span></div></ReaderLink>
      <section className="mt-16 sm:mt-24"><div className="mb-8"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Continue reading</p><h2 className="mt-2 text-3xl sm:text-4xl font-serif font-bold text-primary">Recent devotionals</h2></div><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">{recentDevotionals.map((item) => <ReaderLink key={item.id} item={item} className="group bg-white border border-stone-200 p-6 sm:p-8 hover:border-accent transition-colors"><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-accent"><CalendarDays className="w-4 h-4" /> {dateLabel(item.pubDate)}</div><h3 className="mt-5 text-2xl font-serif font-bold leading-tight text-primary group-hover:text-accent transition-colors">{item.title}</h3><p className="mt-4 text-sm text-stone-500 leading-relaxed line-clamp-3">{plainText(item.content || item.description)}</p><span className="mt-7 inline-flex text-xs font-bold uppercase tracking-widest text-primary">Read devotional →</span></ReaderLink>)}</div></section>
    </>}</div></div>;
}
