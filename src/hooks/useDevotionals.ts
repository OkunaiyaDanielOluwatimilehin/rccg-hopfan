import { useEffect, useState } from 'react';

export type RssDevotional = {
  id: string;
  slug: string;
  title: string;
  content: string;
  description: string;
  pubDate: string;
  link: string;
};

type RssResponse = { status?: string; items?: Array<Record<string, unknown>> };
type DevotionalData = { todaysDevotional: RssDevotional | null; recentDevotionals: RssDevotional[] };

const feeds = [
  'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fwww.openheavens.com%2Ffeed%2F',
  'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fopenheaven.com%2Ffeed%2F',
];

let pendingRequest: Promise<DevotionalData> | null = null;

export function devotionalSlug(item: Pick<RssDevotional, 'title' | 'id'>) {
  const title = item.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return `${title || 'open-heavens'}-${item.id.replace(/[^a-z0-9]/gi, '').slice(-8)}`;
}

function localDateKey() {
  const now = new Date();
  const date = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  return `open_heavens_cache_${date}`;
}

function parseItems(items: Array<Record<string, unknown>>): DevotionalData {
  const matches = items
    .filter((item) => {
      const title = String(item.title || '').toLowerCase();
      return title.includes('open heaven') && !title.includes('teen') && !title.includes('prayer');
    })
    .map((item, index) => {
      const id = String(item.guid || item.link || `${item.title}-${index}`);
      const devotional = {
        id,
        slug: '',
        title: String(item.title || 'Open Heavens Daily Devotional'),
        content: String(item.content || ''),
        description: String(item.description || ''),
        pubDate: String(item.pubDate || item.published || ''),
        link: String(item.link || ''),
      };
      return { ...devotional, slug: devotionalSlug(devotional) };
    })
    .sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return { todaysDevotional: matches[0] || null, recentDevotionals: matches.slice(1) };
}

async function loadDevotionals(): Promise<DevotionalData> {
  const cacheKey = localDateKey();
  try {
    const cached = localStorage.getItem(cacheKey);
    if (cached) return JSON.parse(cached) as DevotionalData;
  } catch { /* Cache access must never block devotional reading. */ }

  for (const endpoint of feeds) {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) continue;
      const payload = await response.json() as RssResponse;
      const data = parseItems(payload.items || []);
      if (!data.todaysDevotional) continue;
      try { localStorage.setItem(cacheKey, JSON.stringify(data)); } catch { /* storage full/private */ }
      return data;
    } catch { /* Try fallback feed. */ }
  }
  throw new Error('Open Heavens feed unavailable');
}

export function useDevotionals() {
  const [data, setData] = useState<DevotionalData>({ todaysDevotional: null, recentDevotionals: [] });
  const [loading, setLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    pendingRequest ||= loadDevotionals().finally(() => { pendingRequest = null; });
    pendingRequest.then((result) => {
      if (active) setData(result);
    }).catch(() => {
      if (active) setUnavailable(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return { ...data, loading, unavailable };
}
