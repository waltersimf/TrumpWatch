import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  fetchNews,
  getDashboardSnapshot,
  readCache,
  refreshQuote,
  type DashboardSnapshot,
} from '../data/dashboard';
import type { NewsArticle, TrumpQuote } from '../data/transform';
import { refreshHomeWidgets } from '../widgets/register';
import { isServerDataStale } from './format';

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const WAKE_UP_RETRY_MS = 20 * 1000;

export type QuoteState = 'idle' | 'loading' | 'noOther' | 'failed';

export function useDashboard() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [news, setNews] = useState<NewsArticle[]>([]);
  // Kept apart from the snapshot: the server returns a random quote each time,
  // and a background refresh must not replace the one being read.
  const [quote, setQuote] = useState<TrumpQuote | null>(null);
  const [quoteState, setQuoteState] = useState<QuoteState>('idle');
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  // True once the first network attempt has finished, whatever its result.
  const [settled, setSettled] = useState(false);
  const inFlight = useRef(false);
  const lastLoad = useRef(0);
  const wakeUpTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async (allowWakeUpRetry = true) => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const [next, latestNews] = await Promise.all([
        getDashboardSnapshot(),
        fetchNews().catch(() => null),
      ]);
      setSnapshot(next);
      setFailed(false);
      setQuote((current) => current ?? next.quote);
      setNews((current) => {
        if (latestNews?.length) return latestNews;
        return next.source === 'cache' && current.length ? current : next.news;
      });
      void refreshHomeWidgets(next).catch((error) => {
        console.warn('[Widgets] Refresh failed', error);
      });
      if (next.source === 'live') lastLoad.current = Date.now();
      if (allowWakeUpRetry && isServerDataStale(next)) {
        if (wakeUpTimer.current) clearTimeout(wakeUpTimer.current);
        wakeUpTimer.current = setTimeout(() => void load(false), WAKE_UP_RETRY_MS);
      }
    } catch (error) {
      console.warn('[Dashboard] Load failed', error);
      setFailed(true);
    } finally {
      inFlight.current = false;
      setSettled(true);
    }
  }, []);

  useEffect(() => {
    // Show saved data at once; the network response replaces it.
    void readCache()
      .then((cached) => {
        if (!cached) return;
        setSnapshot((current) => current ?? cached);
        setNews((current) => (current.length ? current : cached.news));
        setQuote((current) => current ?? cached.quote);
      })
      .catch(() => undefined);
    void load();

    const refreshIfDue = () => {
      if (AppState.currentState === 'active' && Date.now() - lastLoad.current >= REFRESH_INTERVAL_MS) {
        void load();
      }
    };
    const interval = setInterval(refreshIfDue, 60 * 1000);
    const subscription = AppState.addEventListener('change', refreshIfDue);
    return () => {
      clearInterval(interval);
      subscription.remove();
      if (wakeUpTimer.current) clearTimeout(wakeUpTimer.current);
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const nextQuote = useCallback(async () => {
    setQuoteState('loading');
    try {
      const result = await refreshQuote(quote?.id);
      if (result.quote) setQuote(result.quote);
      setQuoteState(result.refreshed ? 'idle' : result.quote ? 'noOther' : 'failed');
    } catch {
      setQuoteState('failed');
    }
  }, [quote?.id]);

  return { snapshot, news, quote, quoteState, refreshing, failed, settled, refresh, nextQuote };
}

export type Dashboard = ReturnType<typeof useDashboard>;
