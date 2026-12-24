import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getDashboardSnapshot, readCache, type DashboardSnapshot } from '../data/dashboard';
import { pickQuote, type TrumpQuote } from '../data/transform';
import { refreshHomeWidgets } from '../widgets/register';

const REFRESH_INTERVAL_MS = 10 * 60 * 1000;

export function useDashboard() {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  // Kept apart from the snapshot: a background refresh must not replace the
  // quote being read.
  const [quote, setQuote] = useState<TrumpQuote | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [failed, setFailed] = useState(false);
  // True once the first network attempt has finished, whatever its result.
  const [settled, setSettled] = useState(false);
  const inFlight = useRef(false);
  const lastLoad = useRef(0);

  const load = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    try {
      const next = await getDashboardSnapshot();
      setSnapshot(next);
      setFailed(false);
      setQuote((current) => current ?? pickQuote(next.quotes));
      void refreshHomeWidgets(next).catch((error) => {
        console.warn('[Widgets] Refresh failed', error);
      });
      if (next.source === 'live') lastLoad.current = Date.now();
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
        setQuote((current) => current ?? pickQuote(cached.quotes));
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
    };
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  const nextQuote = useCallback(() => {
    setQuote((current) => pickQuote(snapshot?.quotes ?? [], current?.id) ?? current);
  }, [snapshot]);

  return { snapshot, quote, refreshing, failed, settled, refresh, nextQuote };
}

export type Dashboard = ReturnType<typeof useDashboard>;
